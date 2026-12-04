
<!-- src/features/items/components/ItemCreateModal.vue -->
<template>
  <BaseModal
    :is-open="isOpen && canUpdateItems"
    title="Add New Item"
    description="Add a new product to your workspace catalog"
    @close="handleClose"
  >
    <template #icon>
      <Package class="w-4 h-4" />
    </template>

    <form
      id="create-item-form"
      class="space-y-5"
      @submit.prevent
    >
      <!-- Title -->
      <div class="space-y-2">
        <label class="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Item Title <span class="text-red-500">*</span>
        </label>
        <input
          v-model="form.title"
          required
          type="text"
          maxlength="255"
          class="w-full rounded-xl border border-slate-200 dark:border-slate-700
                 bg-white dark:bg-slate-900
                 text-slate-900 dark:text-white
                 placeholder:text-slate-400 dark:placeholder:text-slate-500
                 px-4 py-3 text-sm
                 transition
                 focus:outline-none
                 focus:ring-2
                 focus:ring-brand-500/20
                 focus:border-brand-500"
          placeholder="Wireless Noise-Cancelling Headphones"
        />
      </div>

      <!-- SKU & Price Row -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- SKU -->
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            SKU / Part Number <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.sku"
            required
            type="text"
            maxlength="100"
            class="w-full rounded-xl border border-slate-200 dark:border-slate-700
                   bg-white dark:bg-slate-900
                   text-slate-900 dark:text-white
                   placeholder:text-slate-400 dark:placeholder:text-slate-500
                   px-4 py-3 text-sm font-mono uppercase
                   transition
                   focus:outline-none
                   focus:ring-2
                   focus:ring-brand-500/20
                   focus:border-brand-500"
            placeholder="ELEC-WHP-001"
          />
        </div>

        <!-- Base Price -->
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Base Price
          </label>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-bold text-sm select-none">
              {{ CURRENCY_SYMBOL }}
            </span>
            <input
              v-model="displayPrice"
              @input="onPriceInput"
              type="text"
              inputmode="numeric"
              class="js-price-input w-full rounded-xl border border-slate-200 dark:border-slate-700
                     bg-white dark:bg-slate-900
                     text-slate-900 dark:text-white
                     placeholder:text-slate-400 dark:placeholder:text-slate-500
                     pl-8 pr-4 py-3 text-sm
                     transition
                     focus:outline-none
                     focus:ring-2
                     focus:ring-brand-500/20
                     focus:border-brand-500"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>
    </form>

    <template #footer>
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="handleClose"
          class="flex-1 rounded-xl border border-slate-200 dark:border-slate-700
                 bg-white dark:bg-slate-900
                 text-slate-700 dark:text-slate-300
                 hover:bg-slate-50 dark:hover:bg-slate-800
                 px-4 py-2.5 font-semibold transition cursor-pointer"
        >
          Cancel
        </button>

        <AsyncButton
          :action="submitItem"
          :disabled="!canUpdateItems"
          class="flex-1 rounded-xl bg-slate-900 dark:bg-white
                 text-white dark:text-slate-900
                 font-bold
                 px-4 py-2.5
                 hover:opacity-90
                 transition cursor-pointer"
        >
          Save Item
        </AsyncButton>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { Package } from "lucide-vue-next"

import BaseModal from "@/components/ui/BaseModal.vue"
import AsyncButton from "@/components/layout/AsyncButton.vue"
import { itemService } from "../services/item.service"
import type { ItemCreate } from "../types/item.types"
import { useToast } from "@/composables/useToast"
import { priceFormatter } from "@/utils/priceFormatter"
import { useAuthStore } from "@/features/auth/services/auth.store"

const props = defineProps<{
  isOpen: boolean
  workspaceId: string
}>()

const emit = defineEmits<{
  (e: "close"): void
  (e: "created", item: any): void
}>()

const authStore = useAuthStore()

const canUpdateItems = computed(() =>
  authStore.canUpdateModule("items")
)

const { showToast } = useToast()

// Configured local currency constant
const CURRENCY_SYMBOL = "£"

// Tracks the typed-decimal formatted price shown in UI
const displayPrice = ref<string>("")

const form = ref<ItemCreate>({
  title: "",
  sku: "",
  base_price: null
})

// Reset on open
watch(
  () => props.isOpen,
  (open) => {
    if (open && canUpdateItems.value) {
      form.value = {
        title: "",
        sku: "",
        base_price: null
      }
      displayPrice.value = ""
    }
  }
)

/**
 * Direct input listener to intercept changes on our classified price target
 */
const onPriceInput = (event: Event) => {
  if (!canUpdateItems.value) return

  const el = event.target as HTMLInputElement
  displayPrice.value = priceFormatter.formatElement(el, "js-price-input")
}

const handleClose = () => {
  emit("close")
}

const submitItem = async () => {
  if (!canUpdateItems.value) return

  const trimmedTitle = form.value.title.trim()
  const trimmedSku = form.value.sku.trim().toUpperCase()

  if (!trimmedTitle) {
    showToast("Item Title is required", "error")
    throw new Error("Item Title is required")
  }

  if (!trimmedSku) {
    showToast("SKU is required", "error")
    throw new Error("SKU is required")
  }

  // Safely translate UI decimal text into backend integer cents (or null)
  const basePriceInCents = priceFormatter.toCents(displayPrice.value)

  const payload: ItemCreate = {
    title: trimmedTitle,
    sku: trimmedSku,
    base_price: basePriceInCents
  }

  try {
    const newItem = await itemService.create(props.workspaceId, payload)

    showToast("Item created successfully", "success")
    emit("created", newItem)
    emit("close")
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.detail ||
      error.message ||
      "An unexpected error occurred"

    const displayMessage = Array.isArray(errorMessage)
      ? errorMessage[0].msg
      : errorMessage

    showToast(displayMessage, "error")
    throw error
  }
}
</script>
