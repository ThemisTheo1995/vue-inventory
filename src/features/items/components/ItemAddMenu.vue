
<template>
  <div
    v-if="canUpdateItems"
    ref="menuRef"
    class="relative flex items-center shrink-0"
  >
    <!-- Add item button -->
    <button
      type="button"
      @click="toggleMenu"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      class="group relative inline-flex min-h-11 items-center justify-center gap-2
             rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold
             text-white shadow-md transition-all duration-200
             hover:shadow-lg hover:shadow-slate-900/20
             active:scale-[0.97]
             dark:bg-white dark:text-slate-950
             dark:hover:shadow-white/20
             sm:px-5"
    >
      <Plus class="h-4 w-4 shrink-0" />
      <span>Add Item</span>

      <ChevronDown
        class="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>

    <!-- Dropdown -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-1 scale-[0.98]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-1 scale-[0.98]"
    >
      <div
        v-if="isOpen && canUpdateItems"
        class="absolute z-50 w-[min(18rem,calc(100vw-2rem))]
                overflow-hidden rounded-xl border border-slate-200
                bg-white p-2 shadow-xl
                dark:border-slate-700 dark:bg-slate-900"
        :class="[
          opensUp
            ? 'bottom-full mb-2 origin-bottom-right'
            : 'top-full mt-2 origin-top-right',
          alignRight ? 'right-0' : 'left-0',
        ]"
        role="menu"
        aria-label="Create items"
      >
        <!-- Heading -->
        <div class="px-3 pb-2 pt-2">
          <p
            class="text-[10px] font-black uppercase tracking-widest
                   text-slate-400"
          >
            Create items
          </p>
          <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Choose how you want to add items
          </p>
        </div>

        <div class="space-y-1">
          <!-- Single item -->
          <button
            type="button"
            role="menuitem"
            @click="selectOption('single')"
            class="group flex min-h-[68px] w-full items-center gap-3
                   rounded-lg p-3 text-left transition-colors
                   hover:bg-slate-50
                   focus-visible:outline-none focus-visible:ring-2
                   focus-visible:ring-indigo-500
                   dark:hover:bg-slate-800"
          >
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center
                     rounded-xl bg-slate-100 text-slate-600
                     transition-colors
                     group-hover:bg-slate-200
                     dark:bg-slate-800 dark:text-slate-300
                     dark:group-hover:bg-slate-700"
            >
              <PackagePlus class="h-5 w-5" />
            </div>

            <div class="min-w-0 flex-1">
              <p class="text-sm font-bold text-slate-900 dark:text-white">
                Single item
              </p>
              <p class="mt-1 text-xs leading-4 text-slate-500 dark:text-slate-400">
                Create an item manually
              </p>
            </div>

            <ChevronRight
              class="h-4 w-4 shrink-0 text-slate-400
                     transition-transform
                     group-hover:translate-x-0.5"
            />
          </button>

          <!-- Divider -->
          <div class="mx-3 border-t border-slate-100 dark:border-slate-800" />

          <!-- Bulk import -->
          <button
            type="button"
            role="menuitem"
            @click="selectOption('bulk')"
            class="group flex min-h-[68px] w-full items-center gap-3
                   rounded-lg p-3 text-left transition-colors
                   hover:bg-teal-50
                   focus-visible:outline-none focus-visible:ring-2
                   focus-visible:ring-teal-500
                   dark:hover:bg-teal-900/20"
          >
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center
                     rounded-xl bg-teal-50 text-teal-600
                     transition-colors
                     group-hover:bg-teal-100
                     dark:bg-teal-900/30 dark:text-teal-400
                     dark:group-hover:bg-teal-900/50"
            >
              <FileSpreadsheet class="h-5 w-5" />
            </div>

            <div class="min-w-0 flex-1">
              <p class="text-sm font-bold text-slate-900 dark:text-white">
                Bulk import
              </p>
              <p class="mt-1 text-xs leading-4 text-slate-500 dark:text-slate-400">
                Import multiple items using CSV
              </p>
            </div>

            <ChevronRight
              class="h-4 w-4 shrink-0 text-slate-400
                     transition-transform
                     group-hover:translate-x-0.5"
            />
          </button>
        </div>

        <!-- Footer hint -->
        <div
          class="mt-2 border-t border-slate-100 px-3 py-2
                 dark:border-slate-800"
        >
          <p class="text-[11px] text-slate-400">
            Select an option to continue
          </p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"
import {
  Plus,
  ChevronDown,
  ChevronRight,
  PackagePlus,
  FileSpreadsheet,
} from "lucide-vue-next"

import { useAuthStore } from "@/features/auth/services/auth.store"

const emit = defineEmits<{
  single: []
  bulk: []
}>()

const authStore = useAuthStore()

const canUpdateItems = computed(() =>
  authStore.canUpdateModule("items")
)

const menuRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const opensUp = ref(false)
const alignRight = ref(false)

const toggleMenu = () => {
  if (!canUpdateItems.value) return

  if (isOpen.value) {
    closeMenu()
    return
  }

  calculatePosition()
  isOpen.value = true
}

const calculatePosition = () => {
  if (!menuRef.value || !canUpdateItems.value) return

  const rect = menuRef.value.getBoundingClientRect()

  const dropdownWidth = Math.min(
    288,
    window.innerWidth - 32,
  )

  const spaceOnRight = window.innerWidth - rect.left
  const spaceOnLeft = rect.right

  // Align left by default. Flip right only when necessary.
  alignRight.value =
    spaceOnRight < dropdownWidth && spaceOnLeft >= dropdownWidth

  const availableBelow = window.innerHeight - rect.bottom
  const availableAbove = rect.top

  opensUp.value =
    availableBelow < 280 && availableAbove > availableBelow
}

const closeMenu = () => {
  isOpen.value = false
}

const selectOption = (option: "single" | "bulk") => {
  if (!canUpdateItems.value) return

  closeMenu()

  if (option === "single") {
    emit("single")
  } else {
    emit("bulk")
  }
}

const handleClickOutside = (event: MouseEvent | TouchEvent) => {
  if (
    menuRef.value &&
    !menuRef.value.contains(event.target as Node)
  ) {
    closeMenu()
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isOpen.value) {
    closeMenu()
  }
}

const handleViewportChange = () => {
  if (isOpen.value) {
    calculatePosition()
  }
}

watch(canUpdateItems, (allowed) => {
  if (!allowed) {
    closeMenu()
  }
})

onMounted(() => {
  document.addEventListener("click", handleClickOutside)
  document.addEventListener("touchstart", handleClickOutside)
  document.addEventListener("keydown", handleKeydown)
  window.addEventListener("resize", handleViewportChange)
  window.addEventListener("scroll", handleViewportChange, true)
})

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside)
  document.removeEventListener("touchstart", handleClickOutside)
  document.removeEventListener("keydown", handleKeydown)
  window.removeEventListener("resize", handleViewportChange)
  window.removeEventListener("scroll", handleViewportChange, true)
})
</script>
