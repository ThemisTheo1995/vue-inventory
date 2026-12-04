
<script setup lang="ts">
import { computed, ref, watch } from "vue"
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from "lucide-vue-next"

import { itemService } from "@/features/items/services/item.service"
import type { BulkUploadRowError } from "@/features/items/types/item.types"
import { useAuthStore } from "@/features/auth/services/auth.store"

const props = defineProps<{
  isOpen: boolean
  workspaceId: string
}>()

const emit = defineEmits<{
  close: []
  completed: []
}>()

const authStore = useAuthStore()

const canUpdateItems = computed(() =>
  authStore.canUpdateModule("items")
)

const MAX_FILE_SIZE = 20 * 1024 * 1024
const MAX_DISPLAYED_ERRORS = 100

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)

const isDragging = ref(false)
const isUploading = ref(false)
const hasCompleted = ref(false)
const hasError = ref(false)

const errorMessage = ref("")
const rowErrors = ref<BulkUploadRowError[]>([])

const created = ref(0)
const skipped = ref(0)
const failed = ref(0)
const processed = ref(0)

const totalResults = computed(
  () => created.value + skipped.value + failed.value,
)

const progressPercentage = computed(() => {
  if (!totalResults.value) return 0

  return Math.min(
    100,
    Math.round((processed.value / totalResults.value) * 100),
  )
})

const canUpload = computed(
  () => canUpdateItems.value && !!selectedFile.value && !isUploading.value,
)

watch(
  () => props.isOpen,
  (isOpen) => {
    if (isOpen && canUpdateItems.value) {
      resetState()
    }
  },
)

watch(canUpdateItems, (allowed) => {
  if (!allowed) {
    isDragging.value = false
    selectedFile.value = null
    if (fileInput.value) {
      fileInput.value.value = ""
    }
  }
})

function resetState() {
  selectedFile.value = null
  isDragging.value = false
  isUploading.value = false
  hasCompleted.value = false
  hasError.value = false
  errorMessage.value = ""
  rowErrors.value = []

  created.value = 0
  skipped.value = 0
  failed.value = 0
  processed.value = 0

  if (fileInput.value) {
    fileInput.value.value = ""
  }
}

function close() {
  if (isUploading.value) return

  emit("close")
}

function openFilePicker() {
  if (!canUpdateItems.value || isUploading.value) return

  fileInput.value?.click()
}

function validateFile(file: File): boolean {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    errorMessage.value = "Please select a CSV file."
    hasError.value = true
    return false
  }

  if (file.size > MAX_FILE_SIZE) {
    errorMessage.value = "The file must be smaller than 20 MB."
    hasError.value = true
    return false
  }

  if (file.size === 0) {
    errorMessage.value = "The selected file is empty."
    hasError.value = true
    return false
  }

  errorMessage.value = ""
  hasError.value = false

  return true
}

function selectFile(file?: File) {
  if (!canUpdateItems.value || !file || isUploading.value) return

  if (!validateFile(file)) {
    selectedFile.value = null

    if (fileInput.value) {
      fileInput.value.value = ""
    }

    return
  }

  selectedFile.value = file
  hasError.value = false
  errorMessage.value = ""
  rowErrors.value = []
}

function onFileChange(event: Event) {
  if (!canUpdateItems.value) return

  const target = event.target as HTMLInputElement
  selectFile(target.files?.[0])
}

function onDragOver(event: DragEvent) {
  event.preventDefault()

  if (canUpdateItems.value && !isUploading.value) {
    isDragging.value = true
  }
}

function onDragLeave(event: DragEvent) {
  event.preventDefault()
  isDragging.value = false
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  isDragging.value = false

  if (!canUpdateItems.value || isUploading.value) return

  const file = event.dataTransfer?.files?.[0]
  selectFile(file)
}

function removeFile() {
  if (!canUpdateItems.value || isUploading.value) return

  selectedFile.value = null
  errorMessage.value = ""
  hasError.value = false

  if (fileInput.value) {
    fileInput.value.value = ""
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

async function startBulkUpload() {
  if (!canUpdateItems.value || !selectedFile.value || isUploading.value) return

  isUploading.value = true
  hasCompleted.value = false
  hasError.value = false
  errorMessage.value = ""
  rowErrors.value = []

  let receivedCompleteEvent = false

  try {
    for await (const event of itemService.bulkUpload(
      props.workspaceId,
      selectedFile.value,
    )) {
      if (event.type === "batch") {
        created.value += event.created ?? 0
        skipped.value += event.skipped ?? 0
        failed.value += event.failed ?? 0
        processed.value += event.processed ?? 0

        if (event.errors?.length) {
          const remaining = MAX_DISPLAYED_ERRORS - rowErrors.value.length

          if (remaining > 0) {
            rowErrors.value.push(...event.errors.slice(0, remaining))
          }
        }
      }

      if (event.type === "complete") {
        receivedCompleteEvent = true
        hasCompleted.value = true

        // Include any final counters supplied by the completion event.
        created.value = event.created ?? created.value
        skipped.value = event.skipped ?? skipped.value
        failed.value = event.failed ?? failed.value
        processed.value = event.processed ?? processed.value

        if (event.errors?.length) {
          const remaining = MAX_DISPLAYED_ERRORS - rowErrors.value.length

          if (remaining > 0) {
            rowErrors.value.push(...event.errors.slice(0, remaining))
          }
        }

        break
      }

      if (event.type === "error") {
        hasError.value = true
        errorMessage.value = event.message || "The import could not be completed."
        break
      }
    }

    if (!receivedCompleteEvent && !hasError.value) {
      hasError.value = true
      errorMessage.value =
        "The connection ended before the import was completed."
    }
  } catch (error) {
    hasError.value = true
    errorMessage.value =
      error instanceof Error
        ? error.message
        : "Something went wrong while importing your items."
  } finally {
    isUploading.value = false

    // Earlier batches may already have been committed even if a later
    // batch fails. Refresh the item list whenever records were created.
    if (created.value > 0) {
      emit("completed")
    }
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="bulk-modal">
      <div
        v-if="isOpen && canUpdateItems"
        class="fixed inset-0 z-50 flex items-end justify-center
               bg-black/50 sm:items-center sm:p-4"
        @click.self="close"
        @keydown.esc="close"
      >
        <section
          class="flex h-[100dvh] w-full flex-col overflow-hidden
                 bg-white shadow-xl
                 sm:h-auto sm:max-h-[90dvh] sm:max-w-xl sm:rounded-2xl
                 dark:bg-gray-900"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-upload-title"
        >
          <!-- Header -->
          <header
            class="flex shrink-0 items-center justify-between gap-3
                   border-b border-gray-200 px-4 py-4
                   sm:px-6 dark:border-gray-700"
          >
            <div class="flex min-w-0 items-center gap-3">
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center
                       rounded-xl bg-indigo-50 text-indigo-600
                       dark:bg-indigo-500/10 dark:text-indigo-400"
              >
                <FileSpreadsheet class="h-5 w-5" />
              </div>

              <div class="min-w-0">
                <h2
                  id="bulk-upload-title"
                  class="truncate text-lg font-semibold text-gray-900
                         dark:text-white"
                >
                  Bulk import items
                </h2>

                <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Import items using a CSV file
                </p>
              </div>
            </div>

            <button
              type="button"
              class="flex h-10 w-10 shrink-0 items-center justify-center
                     rounded-lg text-gray-400 transition
                     hover:bg-gray-100 hover:text-gray-700
                     disabled:cursor-not-allowed disabled:opacity-40
                     dark:hover:bg-gray-800 dark:hover:text-white"
              :disabled="isUploading"
              aria-label="Close modal"
              @click="close"
            >
              <X class="h-5 w-5" />
            </button>
          </header>

          <!-- Scrollable content -->
          <div
            class="min-h-0 flex-1 space-y-5 overflow-y-auto
                   overscroll-contain px-4 py-5 sm:px-6"
          >
            <!-- Introduction -->
            <div>
              <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                Upload your CSV file
              </h3>

              <p class="mt-1 text-sm leading-5 text-gray-500 dark:text-gray-400">
                Select a CSV file containing the items you want to import.
                Existing SKUs will be skipped.
              </p>
            </div>

            <!-- File input -->
            <input
              ref="fileInput"
              type="file"
              accept=".csv,text/csv"
              class="hidden"
              :disabled="isUploading || !canUpdateItems"
              @change="onFileChange"
            />

            <!-- Dropzone -->
            <div
              v-if="!selectedFile"
              class="flex min-h-[180px] cursor-pointer flex-col
                     items-center justify-center rounded-xl border-2
                     border-dashed px-4 py-7 text-center transition
                     sm:min-h-[200px]"
              :class="[
                isDragging
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                  : 'border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-gray-700 dark:bg-gray-800/50 dark:hover:bg-gray-800',
              ]"
              @click="openFilePicker"
              @dragover="onDragOver"
              @dragleave="onDragLeave"
              @drop="onDrop"
            >
              <div
                class="mb-3 flex h-12 w-12 items-center justify-center
                       rounded-full bg-indigo-100 text-indigo-600
                       dark:bg-indigo-500/10 dark:text-indigo-400"
              >
                <UploadCloud class="h-6 w-6" />
              </div>

              <p class="text-sm font-semibold text-gray-800 dark:text-gray-100">
                Drop your CSV file here
              </p>

              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                or
                <span class="font-semibold text-indigo-600 dark:text-indigo-400">
                  browse files
                </span>
              </p>

              <p class="mt-3 text-xs text-gray-400 dark:text-gray-500">
                CSV format · Maximum file size 20 MB
              </p>
            </div>

            <!-- Selected file -->
            <div
              v-else
              class="flex items-center gap-3 rounded-xl border
                     border-gray-200 bg-gray-50 p-3
                     dark:border-gray-700 dark:bg-gray-800/60"
            >
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center
                       rounded-lg bg-green-100 text-green-700
                       dark:bg-green-500/10 dark:text-green-400"
              >
                <FileSpreadsheet class="h-5 w-5" />
              </div>

              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-gray-800 dark:text-white">
                  {{ selectedFile.name }}
                </p>

                <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {{ formatFileSize(selectedFile.size) }}
                </p>
              </div>

              <button
                v-if="!isUploading"
                type="button"
                class="flex h-9 w-9 shrink-0 items-center justify-center
                       rounded-lg text-gray-400 transition
                       hover:bg-red-50 hover:text-red-600
                       dark:hover:bg-red-500/10"
                aria-label="Remove selected file"
                @click="removeFile"
              >
                <Trash2 class="h-4 w-4" />
              </button>

              <Loader2
                v-else
                class="h-5 w-5 shrink-0 animate-spin text-indigo-600"
              />
            </div>

            <!-- General error -->
            <div
              v-if="hasError"
              class="flex items-start gap-3 rounded-lg border
                     border-red-200 bg-red-50 p-3
                     dark:border-red-900/50 dark:bg-red-500/10"
            >
              <AlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

              <div class="min-w-0">
                <p class="text-sm font-semibold text-red-800 dark:text-red-300">
                  Import issue
                </p>

                <p class="mt-1 break-words text-sm text-red-700 dark:text-red-400">
                  {{ errorMessage }}
                </p>
              </div>
            </div>

            <!-- Upload progress -->
            <div v-if="isUploading || hasCompleted || created > 0" class="space-y-3">
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                  Import progress
                </h3>

                <span
                  v-if="isUploading"
                  class="flex items-center gap-1.5 text-xs font-medium
                         text-indigo-600 dark:text-indigo-400"
                >
                  <Loader2 class="h-3.5 w-3.5 animate-spin" />
                  Importing...
                </span>

                <span
                  v-else-if="hasCompleted"
                  class="flex items-center gap-1.5 text-xs font-medium
                         text-green-600 dark:text-green-400"
                >
                  <CheckCircle2 class="h-3.5 w-3.5" />
                  Completed
                </span>

                <span
                  v-else
                  class="text-xs font-medium text-amber-600 dark:text-amber-400"
                >
                  Interrupted
                </span>
              </div>

              <div
                class="h-2 overflow-hidden rounded-full bg-gray-100
                       dark:bg-gray-800"
              >
                <div
                  class="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  :style="{ width: `${progressPercentage}%` }"
                />
              </div>

              <!-- Statistics -->
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    Created
                  </p>
                  <p class="mt-1 text-xl font-semibold text-green-600 dark:text-green-400">
                    {{ created }}
                  </p>
                </div>

                <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    Skipped
                  </p>
                  <p class="mt-1 text-xl font-semibold text-gray-700 dark:text-gray-200">
                    {{ skipped }}
                  </p>
                </div>

                <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    Failed
                  </p>
                  <p class="mt-1 text-xl font-semibold text-red-600 dark:text-red-400">
                    {{ failed }}
                  </p>
                </div>

                <div class="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    Processed
                  </p>
                  <p class="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                    {{ processed }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Row errors -->
            <div v-if="rowErrors.length" class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                  Rows requiring attention
                </h3>

                <span class="text-xs text-gray-500 dark:text-gray-400">
                  {{ rowErrors.length }} shown
                </span>
              </div>

              <div
                class="max-h-48 space-y-2 overflow-y-auto rounded-lg
                       border border-gray-200 p-2
                       dark:border-gray-700"
              >
                <div
                  v-for="(error, index) in rowErrors"
                  :key="`${error.row}-${index}`"
                  class="flex items-start gap-2 rounded-md bg-red-50
                         px-3 py-2 dark:bg-red-500/10"
                >
                  <AlertCircle
                    class="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                  />

                  <p class="min-w-0 break-words text-xs text-red-700 dark:text-red-300">
                    <span class="font-semibold">Row {{ error.row }}:</span>
                    {{ error.error }}
                  </p>
                </div>
              </div>

              <p
                v-if="failed > rowErrors.length"
                class="text-xs text-gray-500 dark:text-gray-400"
              >
                Showing the first {{ rowErrors.length }} errors.
              </p>
            </div>

            <!-- Help text -->
            <div
              v-if="!isUploading && !hasCompleted && !created"
              class="flex items-start gap-2 rounded-lg bg-blue-50 p-3
                     dark:bg-blue-500/10"
            >
              <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />

              <p class="text-xs leading-5 text-blue-800 dark:text-blue-300">
                Items are validated individually. Invalid rows won't prevent
                valid rows from being imported.
              </p>
            </div>

            <div
              v-if="hasCompleted && created === 0"
              class="rounded-lg bg-gray-50 p-3 text-sm text-gray-600
                     dark:bg-gray-800 dark:text-gray-300"
            >
              Import finished. No new items were created.
            </div>

            <div
              v-if="hasCompleted && created > 0"
              class="flex items-start gap-2 rounded-lg bg-green-50 p-3
                     dark:bg-green-500/10"
            >
              <CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />

              <p class="text-sm text-green-800 dark:text-green-300">
                Import completed. {{ created }} item{{ created === 1 ? "" : "s" }}
                {{ created === 1 ? "was" : "were" }} created successfully.
              </p>
            </div>
          </div>

          <!-- Fixed footer -->
          <footer
            class="shrink-0 border-t border-gray-200 bg-white
                   px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]
                   sm:px-6 dark:border-gray-700 dark:bg-gray-900"
          >
            <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                class="w-full rounded-lg border border-gray-300 px-4 py-2.5
                       text-sm font-medium text-gray-700 transition
                       hover:bg-gray-50 disabled:cursor-not-allowed
                       disabled:opacity-50 sm:w-auto
                       dark:border-gray-600 dark:text-gray-200
                       dark:hover:bg-gray-800"
                :disabled="isUploading"
                @click="close"
              >
                {{ hasCompleted || hasError ? "Close" : "Cancel" }}
              </button>

              <button
                v-if="!hasCompleted"
                type="button"
                class="flex w-full items-center justify-center gap-2
                       rounded-lg bg-indigo-600 px-5 py-2.5
                       text-sm font-semibold text-white transition
                       hover:bg-indigo-700 disabled:cursor-not-allowed
                       disabled:opacity-50 sm:w-auto"
                :disabled="!canUpload"
                @click="startBulkUpload"
              >
                <Loader2
                  v-if="isUploading"
                  class="h-4 w-4 animate-spin"
                />

                <UploadCloud v-else class="h-4 w-4" />

                {{ isUploading ? "Importing..." : "Import items" }}
              </button>

              <button
                v-else
                type="button"
                class="w-full rounded-lg bg-indigo-600 px-5 py-2.5
                       text-sm font-semibold text-white transition
                       hover:bg-indigo-700 sm:w-auto"
                @click="close"
              >
                Done
              </button>
            </div>
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bulk-modal-enter-active,
.bulk-modal-leave-active {
  transition: opacity 0.2s ease;
}

.bulk-modal-enter-active section,
.bulk-modal-leave-active section {
  transition: transform 0.2s ease;
}

.bulk-modal-enter-from,
.bulk-modal-leave-to {
  opacity: 0;
}

.bulk-modal-enter-from section,
.bulk-modal-leave-to section {
  transform: translateY(16px);
}

@media (min-width: 640px) {
  .bulk-modal-enter-from section,
  .bulk-modal-leave-to section {
    transform: scale(0.98);
  }
}
</style>
