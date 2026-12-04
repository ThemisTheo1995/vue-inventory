
<!-- src/views/purchase_orders/PurchaseOrdersView.vue -->
<template>
  <div class="space-y-6 pb-6 lg:pb-10 max-w-full mx-auto">
    <!-- Header Section -->
    <header class="space-y-1">
      <!-- Title & Action Button Row -->
      <div class="flex items-center justify-between gap-4">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-wider">
          {{ $route.meta.title || 'Purchase Orders' }}
        </h1>

        <div v-if="canUpdatePurchaseOrders" class="flex items-center shrink-0">
          <button
            @click="openCreateModal"
            v-tooltip="'New Purchase Order'"
            aria-label="New Purchase Order"
            class="group relative inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-md hover:shadow-lg hover:shadow-slate-900/20 dark:hover:shadow-white/20 active:scale-95 transition-all duration-200"
          >
            <div
              class="absolute inset-0 rounded-xl bg-white/20 dark:bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"
            ></div>

            <Plus class="w-5 h-5 relative z-10 shrink-0" />
          </button>
        </div>
      </div>

      <!-- Description -->
      <p class="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400">
        {{ $route.meta.description || 'Manage and track your supplier purchase orders.' }}
      </p>
    </header>

    <!-- Reusable Table Component -->
    <BaseTable
      v-model:search-query="searchQuery"
      v-model:selected-filters="selectedFilters"
      :filters="tableFilters"
      :items="purchaseOrders"
      :is-loading="isTableLoading"
      :is-searching="isSearching"
      :is-read-only="!canUpdatePurchaseOrders"
      :current-page="currentPage"
      :total-items="totalItems"
      :items-per-page="itemsPerPage"
      :total-pages="totalPages"
      search-placeholder="PO number, Item name, SKU..."
      empty-title="No purchase orders found"
      :empty-description="canUpdatePurchaseOrders ? 'Get started by creating your first purchase order to track supplier items.' : 'There are currently no purchase orders matching your criteria.'"
      create-button-text="Create First PO"
      :column-span="hasPurchaseOrderActions ? 6 : 5"
      @filter-change="onFilterChange"
      @create="openCreateModal"
      @prev-page="prevPage"
      @next-page="nextPage"
    >
      <!-- ================= MOBILE CARDS SLOT ================= -->
      <template #mobile-cards>
        <div
          v-for="po in purchaseOrders"
          :key="po.id"
          @click="navigateToPO(po.id)"
          class="relative p-4 sm:p-5
            rounded-lg
            hover:bg-slate-50 dark:hover:bg-slate-900
            active:bg-slate-100 dark:active:bg-slate-900
            transition-colors cursor-pointer group
            border-b dark:border-slate-900 last:border-0"
        >
          <div class="flex justify-between items-start mb-3">
            <div class="flex items-center gap-3">
              <div class="flex items-center justify-center w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold">
                <Hash class="w-4 h-4" />
              </div>
              <div>
                <p class="font-bold text-slate-900 dark:text-white text-base leading-tight">{{ po.po_number }}</p>
                <p class="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1 flex items-center gap-1">
                  <User class="w-3.5 h-3.5 text-slate-400" />
                  {{ formatSupplierName(po.supplier) }}
                </p>
                <div class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                  <Calendar class="w-3 h-3 text-slate-400" />
                  <span>{{ formatDateTime(po.created_at).date }}</span>
                  <span v-if="formatDateTime(po.created_at).time" class="text-slate-400 dark:text-slate-600">•</span>
                  <span>{{ formatDateTime(po.created_at).time }}</span>
                </div>
              </div>
            </div>
            <StatusBadge :status="po.status" />
          </div>

          <div class="flex justify-between items-end mt-4">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">Amount</p>
              <p class="font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                {{ formatCurrency(po.total_amount) }}
              </p>
            </div>

            <!-- Dynamic Actions -->
            <div v-if="hasPurchaseOrderActions" class="flex items-center gap-1 -mr-2" @click.stop>
              <AsyncButton
                v-if="canUpdatePurchaseOrders && po.status === 'DRAFT'"
                :action="() => updateStatus(po, 'SENT')"
                v-tooltip="'Send Order'"
                class="p-2 text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 rounded-full hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors bg-transparent border-0 cursor-pointer"
              >
                <Send class="w-4 h-4" />
              </AsyncButton>

              <AsyncButton
                v-if="canUpdatePurchaseOrders && po.status === 'SENT'"
                :action="() => updateStatus(po, 'RECEIVED')"
                v-tooltip="'Receive Order'"
                class="p-2 text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors bg-transparent border-0 cursor-pointer"
              >
                <CheckCircle class="w-4 h-4" />
              </AsyncButton>

              <AsyncButton
                v-if="canDeletePurchaseOrders && (po.status === 'DRAFT' || po.status === 'CANCELLED')"
                :action="() => deletePO(po)"
                v-tooltip="'Delete Purchase Order'"
                class="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-400/10 transition-colors bg-transparent border-0 cursor-pointer"
              >
                <Trash2 class="w-4 h-4" />
              </AsyncButton>
            </div>
          </div>
        </div>
      </template>

      <!-- ================= DESKTOP TABLE HEADERS SLOT ================= -->
      <template #desktop-headers>
        <th class="w-[18%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Date Created</th>
        <th class="w-[20%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">PO Number</th>
        <th class="w-[25%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Supplier</th>
        <th class="w-[16%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Status</th>
        <th class="w-[12%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Amount</th>
        <th v-if="hasPurchaseOrderActions" class="w-[9%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-right">Actions</th>
      </template>

      <!-- ================= DESKTOP TABLE ROWS SLOT ================= -->
      <template #desktop-rows>
        <tr
          v-for="po in purchaseOrders"
          :key="po.id"
          @click="navigateToPO(po.id)"
          class="group hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
        >
          <td class="px-6 py-4 relative">
            <div class="absolute left-0 top-0 bottom-0 w-1 bg-brand-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ formatDateTime(po.created_at).date }}
              </span>
              <span class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                {{ formatDateTime(po.created_at).time }}
              </span>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              <div class="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold group-hover:scale-105 transition-transform shadow-sm">
                <Hash class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <p class="font-bold text-slate-900 dark:text-white text-sm truncate">
                  {{ po.po_number }}
                </p>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider truncate">
                  ID: {{ po.id.slice(0, 8) }}
                </p>
              </div>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="flex items-center gap-2.5">
              <div class="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <User class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <p class="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                  {{ formatSupplierName(po.supplier) }}
                </p>
                <p v-if="po.supplier?.email" class="text-xs text-slate-400 dark:text-slate-500 truncate">
                  {{ po.supplier?.email }}
                </p>
              </div>
            </div>
          </td>

          <td class="px-6 py-4">
            <StatusBadge :status="po.status" />
          </td>

          <td class="px-6 py-4">
            <span class="font-mono text-sm font-bold text-slate-700 dark:text-slate-200">
              {{ formatCurrency(po.total_amount) }}
            </span>
          </td>

          <td v-if="hasPurchaseOrderActions" class="px-6 py-4 text-right">
            <div class="flex items-center justify-end gap-1" @click.stop>
              <AsyncButton
                v-if="canUpdatePurchaseOrders && po.status === 'DRAFT'"
                :action="() => updateStatus(po, 'SENT')"
                v-tooltip="'Send Order'"
                class="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all transform active:scale-95 bg-transparent border-0 cursor-pointer"
              >
                <Send class="w-4 h-4" />
              </AsyncButton>

              <AsyncButton
                v-if="canUpdatePurchaseOrders && po.status === 'SENT'"
                :action="() => updateStatus(po, 'RECEIVED')"
                v-tooltip="'Order received'"
                class="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all transform active:scale-95 bg-transparent border-0 cursor-pointer"
              >
                <CheckCircle class="w-4 h-4" />
              </AsyncButton>

              <AsyncButton
                v-if="canDeletePurchaseOrders && (po.status === 'DRAFT' || po.status === 'CANCELLED')"
                :action="() => deletePO(po)"
                v-tooltip="'Delete Purchase Order'"
                class="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-all transform active:scale-95 bg-transparent border-0 cursor-pointer"
              >
                <Trash2 class="w-4 h-4" />
              </AsyncButton>
            </div>
          </td>
        </tr>
      </template>
    </BaseTable>

    <PurchaseOrderCreateModal
      v-if="canUpdatePurchaseOrders"
      :is-open="isCreateModalOpen"
      :workspace-id="workspaceId"
      @close="isCreateModalOpen = false"
      @created="onPOCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, h } from "vue"
import { useRoute, useRouter } from "vue-router"
import {
  Plus, Trash2, Hash, User, Calendar, Send, CheckCircle
} from "lucide-vue-next"

import { useConfirm } from "@/composables/useConfirm"
import { useToast } from "@/composables/useToast"
import { useSearch } from "@/composables/useSearch"
import { useAuthStore } from "@/features/auth/services/auth.store"

import BaseTable from "@/components/ui/table/BaseTable.vue"
import AsyncButton from "@/components/layout/AsyncButton.vue"
import PurchaseOrderCreateModal from "../components/PurchaseOrderCreateModal.vue"

import { purchaseOrderService } from "../services/purchase_order.service"
import type { PurchaseOrder, PurchaseOrderStatus } from "../types/purchase_order.types"
import type { TableFilter } from "@/components/ui/table/types/filter.types.ts"
import { formatCurrency } from "@/utils/currencyFormatter.ts"
import { formatDateTime } from "@/utils/dateFormatter.ts"

// --- Helper Components ---
const StatusBadge = (props: { status: string }) => {
  const getStyle = () => {
    switch (props.status.toUpperCase()) {
      case 'DRAFT': return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
      case 'SENT': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
      case 'IN_TRANSIT': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
      case 'RECEIVED': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
      case 'RETURNED': return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20'
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
      case 'CLOSED': return 'bg-gray-200 text-gray-800 border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
      default: return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
    }
  }

  return h('span', {
    class: `inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStyle()}`
  }, [
    h('span', { class: 'w-1 h-1 rounded-full bg-current opacity-75 mr-1.5' }),
    props.status.replace('_', ' ')
  ])
}

// --- Logic ---
const route = useRoute()
const router = useRouter()
const workspaceId = route.params.workspaceId as string

const authStore = useAuthStore()

const canReadPurchaseOrders = computed(() =>
  authStore.canReadModule("purchase_orders")
)

const canUpdatePurchaseOrders = computed(() =>
  authStore.canUpdateModule("purchase_orders")
)

const canDeletePurchaseOrders = computed(() =>
  authStore.canDeleteModule("purchase_orders")
)

const hasPurchaseOrderActions = computed(() =>
  canUpdatePurchaseOrders.value || canDeletePurchaseOrders.value
)

const { confirm } = useConfirm()
const { showToast } = useToast()

const purchaseOrders = ref<PurchaseOrder[]>([])
const tableFilters = ref<TableFilter[]>([])
const selectedFilters = ref<Record<string, any>>({ status: '' })

const isLoading = ref(true)
const isCreateModalOpen = ref(false)

const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalItems = ref(0)

const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / itemsPerPage.value)))

const formatSupplierName = (supplier?: { name?: string; first_name?: string; last_name?: string | null } | null) => {
  if (!supplier) return "Unknown Supplier"
  if (supplier.name) return supplier.name
  const first = supplier.first_name || ""
  const last = supplier.last_name || ""
  const fullName = `${first} ${last}`.trim()
  return fullName || "Unnamed Supplier"
}

const fetchPurchaseOrders = async (
  searchVal = searchQuery.value,
) => {
  if (!canReadPurchaseOrders.value) {
    purchaseOrders.value = []
    totalItems.value = 0
    tableFilters.value = []
    isLoading.value = false
    return
  }

  try {
    const requestFilters = {
      ...selectedFilters.value,
      search: searchVal?.trim() || undefined,
    }

    const data = await purchaseOrderService.getAll(
      workspaceId,
      currentPage.value,
      itemsPerPage.value,
      requestFilters,
    )

    purchaseOrders.value = data.items || []
    totalItems.value = data.total || 0

    if (data.filters) {
      tableFilters.value = data.filters
    }
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.detail ||
      err.message ||
      'An unexpected error occurred'

    const displayMessage = Array.isArray(errorMessage)
      ? errorMessage[0].msg
      : errorMessage

    showToast(displayMessage, 'error')
  }
}

const onSearchTriggered = async (term: string) => {
  if (!canReadPurchaseOrders.value) return

  currentPage.value = 1
  await fetchPurchaseOrders(term)
}

const onFilterChange = async () => {
  if (!canReadPurchaseOrders.value) return

  currentPage.value = 1
  isLoading.value = true

  try {
    await fetchPurchaseOrders()
  } finally {
    isLoading.value = false
  }
}

const { searchQuery, isSearching } = useSearch(onSearchTriggered)
const isTableLoading = computed(() => isLoading.value || isSearching.value)

const openCreateModal = () => {
  if (!canUpdatePurchaseOrders.value) return
  isCreateModalOpen.value = true
}

const nextPage = async () => {
  if (!canReadPurchaseOrders.value) return
  if (currentPage.value >= totalPages.value) return

  currentPage.value++
  isLoading.value = true

  try {
    await fetchPurchaseOrders()
  } finally {
    isLoading.value = false
  }
}

const prevPage = async () => {
  if (!canReadPurchaseOrders.value) return
  if (currentPage.value <= 1) return

  currentPage.value--
  isLoading.value = true

  try {
    await fetchPurchaseOrders()
  } finally {
    isLoading.value = false
  }
}

const navigateToPO = (id: string) => {
  if (!canReadPurchaseOrders.value) return

  router.push({ name: "purchase-order-details", params: { workspaceId, id } })
}

const updateStatus = async (po: PurchaseOrder, nextStatus: PurchaseOrderStatus) => {
  if (!canUpdatePurchaseOrders.value) return

  const isTransitionConfirmed = await confirm({
    title: `Transition to ${nextStatus}`,
    message: `Are you sure you want to transition this purchase order status to ${nextStatus}? This action dictates downstream order processing.`,
    confirmText: "Confirm Change",
    cancelText: "Cancel",
    variant: nextStatus === "CANCELLED" ? "danger" : "primary"
  })

  if (!isTransitionConfirmed || !canUpdatePurchaseOrders.value) return

  try {
    await purchaseOrderService.update(workspaceId, po.id, { status: nextStatus })
    showToast(`PO successfully moved to ${nextStatus}`, "success")
    po.status = nextStatus
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.detail ||
      err.message ||
      "An unexpected error occurred"

    const displayMessage = Array.isArray(errorMessage)
      ? errorMessage[0].msg
      : errorMessage

    showToast(displayMessage, "error")
    throw err
  }
}

const deletePO = async (po: PurchaseOrder) => {
  if (!canDeletePurchaseOrders.value) return

  const confirmed = await confirm({
    title: "Delete Purchase Order",
    message: `Are you sure you want to delete purchase order ${po.po_number}? This action cannot be undone.`,
    confirmText: "Delete",
    cancelText: "Cancel",
    variant: "danger"
  })

  if (!confirmed || !canDeletePurchaseOrders.value) return

  try {
    await purchaseOrderService.delete(workspaceId, po.id)
    purchaseOrders.value = purchaseOrders.value.filter((p) => p.id !== po.id)
    totalItems.value = Math.max(0, totalItems.value - 1)
    showToast("Purchase order deleted successfully", "success")

    if (purchaseOrders.value.length === 0 && currentPage.value > 1) {
      await prevPage()
    }
  } catch (error) {
    console.error(error)
    showToast("Failed to delete purchase order", "error")
    throw error
  }
}

const onPOCreated = (po: PurchaseOrder) => {
  if (!canUpdatePurchaseOrders.value) return

  purchaseOrders.value.unshift(po)
  totalItems.value++
  navigateToPO(po.id)
}

onMounted(async () => {
  isLoading.value = true

  try {
    await fetchPurchaseOrders()
  } finally {
    isLoading.value = false
  }
})
</script>
