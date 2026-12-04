
<!-- StockAdjustModal.vue -->
<template>
  <BaseModal
    :is-open="isOpen && canUpdateInventory"
    title="Adjust Stock Balance"
    description="Record a manual stock movement for shrinkage, damages, or manual counts."
    max-width="md"
    @close="handleClose"
  >
    <template #icon>
      <div class="flex items-center justify-center w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400">
        <ArrowRightLeft class="w-5 h-5" />
      </div>
    </template>

    <form @submit.prevent class="mt-6 space-y-5">

      <!-- 1. Item Selection -->
      <div class="space-y-1.5 relative">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Item <span class="text-red-500">*</span>
        </label>

        <!-- Preselected (Locked) State -->
        <div
          v-if="preselectedItemId"
          class="flex items-center justify-between w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 px-4 py-3"
        >
          <div class="flex flex-col min-w-0">
            <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
              {{ selectedItem?.title || preselectedItemTitle || 'Preselected Item' }}
            </span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              SKU: {{ selectedItem?.sku || preselectedItemSku || preselectedItemId }}
            </span>
          </div>
        </div>

        <!-- Searchable Combobox -->
        <div v-else-if="selectedItem" class="flex items-center justify-between w-full rounded-xl border border-brand-200 bg-brand-50/50 dark:border-brand-800 dark:bg-brand-900/20 px-4 py-3">
          <div class="flex flex-col min-w-0">
            <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
              {{ selectedItem.title }}
            </span>
            <span class="text-xs font-medium text-brand-700 dark:text-brand-400 truncate">
              SKU: {{ selectedItem.sku || 'No SKU' }}
            </span>
          </div>
          <button
            type="button"
            @click="clearSelection"
            class="p-1.5 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <BaseAutocomplete
          v-else-if="canReadItems"
          v-model="itemSearchInput"
          :search="searchItems"
          :get-item-label="getItemLabel"
          :fetch-on-focus="true"
          :min-chars="0"
          :debounce-ms="300"
          placeholder="Search by name or SKU..."
          input-class="rounded-xl py-3"
          :clearable="true"
          @select="selectItem"
          @clear="clearSelection"
          @search-error="handleItemSearchError"
        >
          <template #option="{ item }">
            <span class="block truncate text-sm font-bold leading-tight text-slate-900 dark:text-white">
              {{ item.title }}
            </span>
            <span class="mt-0.5 block truncate text-xs font-medium text-slate-500 dark:text-slate-400">
              SKU: {{ item.sku || 'N/A' }}
            </span>
          </template>
        </BaseAutocomplete>

        <p
          v-else
          class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/10 dark:text-amber-300"
        >
          You need read access to items to choose an item.
        </p>

      </div>

      <!-- 2. Bin Location Selection -->
      <div class="space-y-1.5 relative">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Bin Location <span class="text-red-500">*</span>
        </label>

        <!-- Preselected (Locked) Bin State -->
        <div
          v-if="preselectedBinId"
          class="flex items-center justify-between w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 px-4 py-3"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <ShelvingUnit class="w-4 h-4 text-slate-400 shrink-0" />
            <div class="flex flex-col min-w-0">
              <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
                {{ preselectedBinCode || 'Assigned Bin' }}
              </span>
              <span class="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                ID: {{ preselectedBinId }}
              </span>
            </div>
          </div>
        </div>

        <!-- Searchable Bin Combobox -->
        <div v-else-if="selectedBin" class="flex items-center justify-between w-full rounded-xl border border-brand-200 bg-brand-50/50 dark:border-brand-800 dark:bg-brand-900/20 px-4 py-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <ShelvingUnit class="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <div class="flex flex-col min-w-0">
                <span class="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {{ selectedBin.code }} <span v-if="selectedBin.zone" class="text-xs font-normal text-slate-500">({{ selectedBin.zone }})</span>
                </span>
                <span class="text-xs font-mono text-brand-700 dark:text-brand-400 truncate">
                  ID: {{ selectedBin.id }}
                </span>
              </div>
            </div>
            <button
              type="button"
              @click="clearBinSelection"
              class="p-1.5 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
        </div>

        <BaseAutocomplete
          v-else-if="canReadBins"
          v-model="binSearchInput"
          :search="searchBins"
          :get-item-label="getBinLabel"
          :fetch-on-focus="true"
          :min-chars="0"
          :debounce-ms="300"
          placeholder="Search by bin code or zone..."
          input-class="rounded-xl py-3"
          :clearable="true"
          @select="selectBin"
          @clear="clearBinSelection"
          @search-error="handleBinSearchError"
        >
          <template #option="{ item }">
            <span class="flex items-center gap-2 text-sm font-bold leading-tight text-slate-900 dark:text-white">
              <ShelvingUnit class="h-3.5 w-3.5 text-slate-400" />
              {{ item.code }}
            </span>
            <span v-if="item.zone" class="mt-0.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Zone: {{ item.zone }}
            </span>
          </template>
        </BaseAutocomplete>

        <p
          v-else
          class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/10 dark:text-amber-300"
        >
          You need read access to bins to choose a bin location.
        </p>
      </div>

      <!-- 3. Adjustment Type -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Adjustment Type <span class="text-red-500">*</span>
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label
            :class="[
              'relative flex flex-col items-center p-3 rounded-xl border cursor-pointer active:scale-95',
              form.mode === 'ADD'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 ring-1 ring-emerald-500/50'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800'
            ]"
          >
            <input type="radio" v-model="form.mode" value="ADD" class="sr-only" />
            <PlusCircle class="w-5 h-5 mb-1.5" />
            <span class="text-xs font-bold uppercase tracking-wide">Add Stock</span>
          </label>

          <label
            :class="[
              'relative flex flex-col items-center p-3 rounded-xl border cursor-pointer active:scale-95',
              form.mode === 'REMOVE'
                ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 ring-1 ring-red-500/50'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800'
            ]"
          >
            <input type="radio" v-model="form.mode" value="REMOVE" class="sr-only" />
            <MinusCircle class="w-5 h-5 mb-1.5" />
            <span class="text-xs font-bold uppercase tracking-wide">Remove Stock</span>
          </label>
        </div>
      </div>

      <!-- 4. Quantity -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Quantity to {{ form.mode === 'ADD' ? 'Add' : 'Remove' }} <span class="text-red-500">*</span>
        </label>
        <input
          v-model.number="form.quantity"
          type="number"
          min="1"
          required
          class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-bold font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          placeholder="0"
        />
      </div>

      <!-- 5. Notes -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Notes <span class="text-red-500">*</span>
        </label>
        <textarea
          v-model="form.notes"
          rows="2"
          required
          maxlength="500"
          class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none"
          placeholder="Enter reason for adjustment..."
        ></textarea>
      </div>

      <!-- 6. Reference ID -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
          Reference ID
        </label>
        <input
          v-model="form.referenceId"
          type="text"
          maxlength="255"
          class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          placeholder="PO-ID, SO-ID..."
        />
      </div>

      <!-- Actions -->
      <div class="pt-4 flex items-center justify-end gap-3 border-t border-slate-200/60 dark:border-slate-800/60">
        <button
          type="button"
          @click="handleClose"
          class="px-4 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
        >
          Cancel
        </button>
        <AsyncButton
          :action="submitAdjustment"
          :disabled="!canUpdateInventory || !form.itemId || form.quantity < 1 || !form.binId.trim() || !form.notes?.trim()"
          class="inline-flex items-center justify-center min-w-[120px] px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold text-sm cursor-pointer"
        >
          Confirm
        </AsyncButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowRightLeft, PlusCircle, MinusCircle, X, ShelvingUnit } from 'lucide-vue-next'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseAutocomplete from '@/components/ui/BaseAutocomplete.vue'
import AsyncButton from '@/components/layout/AsyncButton.vue'
import { useToast } from '@/composables/useToast'
import { inventoryService } from '../services/inventory.service'
import { itemService } from '../../items/services/item.service'
import { binService } from '../../bins/services/bin.service'
import { OrderType } from '../types/inventory.types'
import type { Item } from '../../items/types/item.types'
import type { Bin } from '../../bins/types/bin.types'
import { useAuthStore } from '@/features/auth/services/auth.store'

const props = defineProps<{
  isOpen: boolean
  workspaceId: string
  preselectedItemId?: string | null
  preselectedItemTitle?: string | null
  preselectedItemSku?: string | null
  preselectedBinId?: string | null
  preselectedBinCode?: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created'): void
}>()

const authStore = useAuthStore()

const canUpdateInventory = computed(() =>
  authStore.canUpdateModule('inventory')
)
const canReadBins = computed(() =>
  authStore.canReadModule('bins')
)
const canReadItems = computed(() =>
  authStore.canReadModule('items')
)

const { showToast } = useToast()

type SelectableItem = Pick<Item, 'id' | 'title' | 'sku'>
type SelectableBin = Pick<Bin, 'id' | 'code' | 'zone'>

// Item Search State
const itemSearchInput = ref('')
const selectedItem = ref<SelectableItem | null>(null)

// Bin Search State
const binSearchInput = ref('')
const selectedBin = ref<SelectableBin | null>(null)

const form = ref({
  itemId: '',
  mode: 'ADD' as 'ADD' | 'REMOVE',
  quantity: 1,
  binId: '',
  notes: '',
  referenceId: ''
})

const searchItems = async (query: string) => {
  if (!canUpdateInventory.value || !canReadItems.value) return []

  const response = await itemService.getAll(props.workspaceId, query, 1, 10)
  return response.items || []
}

const searchBins = async (query: string) => {
  if (!canUpdateInventory.value || !canReadBins.value) return []

  const response = await binService.getBins(
    props.workspaceId,
    query || undefined,
    1,
    10,
  )
  return response.items || []
}

const getItemLabel = (item: SelectableItem) => item.title
const getBinLabel = (bin: SelectableBin) =>
  bin.zone ? `${bin.code} (${bin.zone})` : bin.code

const handleItemSearchError = () => {
  showToast('Error searching for items', 'error')
}

const handleBinSearchError = () => {
  showToast('Error searching for bins', 'error')
}

const selectItem = (item: SelectableItem) => {
  if (!canUpdateInventory.value) return

  selectedItem.value = item
  form.value.itemId = item.id
  itemSearchInput.value = item.title
}

const clearSelection = () => {
  if (!canUpdateInventory.value) return

  selectedItem.value = null
  form.value.itemId = ''
  itemSearchInput.value = ''
}

const selectBin = (bin: SelectableBin) => {
  if (!canUpdateInventory.value) return

  selectedBin.value = bin
  form.value.binId = bin.id
  binSearchInput.value = getBinLabel(bin)
}

const clearBinSelection = () => {
  if (!canUpdateInventory.value) return

  selectedBin.value = null
  form.value.binId = ''
  binSearchInput.value = ''
}

watch(() => props.isOpen, (newVal) => {
  if (newVal && canUpdateInventory.value) {
    form.value = {
      itemId: props.preselectedItemId || '',
      mode: 'ADD',
      quantity: 1,
      binId: props.preselectedBinId || '',
      notes: '',
      referenceId: ''
    }

    // Reset Item state
    itemSearchInput.value = ''
    selectedItem.value = null

    // Reset Bin state
    binSearchInput.value = ''
    selectedBin.value = props.preselectedBinId
      ? {
          id: props.preselectedBinId,
          code: props.preselectedBinCode ?? '',
          zone: null,
        }
      : null
  }
})

const handleClose = () => {
  emit('close')
}

const getAdjustmentErrorMessage = (error: unknown): string => {
  let detail: unknown

  if (error && typeof error === 'object') {
    if ('response' in error) {
      const response = error.response
      if (response && typeof response === 'object' && 'data' in response) {
        const data = response.data
        if (data && typeof data === 'object' && 'detail' in data) {
          detail = data.detail
        }
      }
    }

    if (!detail && 'message' in error) {
      detail = error.message
    }
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item?.msg ?? String(item)).join(', ')
  }

  return typeof detail === 'string'
    ? detail
    : 'An unexpected error occurred'
}

const submitAdjustment = async () => {
  if (!canUpdateInventory.value) return
  if (!form.value.itemId) return

  if (form.value.quantity < 1) {
    showToast("Quantity must be at least 1", "error")
    return
  }

  if (!form.value.binId.trim()) {
    showToast("Bin ID is required", "error")
    return
  }

  if (!form.value.notes?.trim()) {
    showToast("Notes are required", "error")
    return
  }

  try {
    const quantityChange = form.value.mode === 'ADD'
      ? Math.abs(form.value.quantity)
      : -Math.abs(form.value.quantity)

    await inventoryService.createStockMovement(props.workspaceId, {
      item_id: form.value.itemId,
      quantity_change: quantityChange,
      bin_id: form.value.binId.trim(),
      notes: form.value.notes.trim(),
      reference_type: OrderType.MANUAL_ADJUSTMENT,
      reference_id: form.value.referenceId || null
    })

    emit('created')
  } catch (error: unknown) {
    showToast(getAdjustmentErrorMessage(error), "error")
    throw error
  }
}
</script>
