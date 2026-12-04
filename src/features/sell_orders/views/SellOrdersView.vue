
<!-- src/views/sell_orders/SellOrdersView.vue -->
<template>
  <div class="space-y-6 pb-6 lg:pb-10 max-w-full mx-auto">
    <!-- Header Section -->
    <header class="space-y-1">
      <!-- Title & Action Button Row -->
      <div class="flex items-center justify-between gap-4">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-wider">
          {{ $route.meta.title || 'Sell Orders' }}
        </h1>

        <div v-if="canUpdateSellOrders" class="flex items-center shrink-0">
          <button
            @click="openCreateModal"
            v-tooltip="'New Sell Order'"
            aria-label="New Sell Order"
            class="group relative inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-md hover:shadow-lg hover:shadow-slate-900/20 dark:hover:shadow-white/20 active:scale-95 transition-all duration-200 cursor-pointer"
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
        {{ $route.meta.description || 'Manage and track your customer sell orders.' }}
      </p>
    </header>

    <!-- Reusable Table Component -->
    <BaseTable
      v-model:search-query="searchQuery"
      v-model:selected-filters="selectedFilters"
      :filters="tableFilters"
      :items="sellOrders"
      :is-loading="isTableLoading"
      :is-searching="isSearching"
      :is-read-only="!canUpdateSellOrders"
      :current-page="currentPage"
      :total-items="totalItems"
      :items-per-page="itemsPerPage"
      :total-pages="totalPages"
      search-placeholder="SO number, Item name, SKU..."
      empty-title="No sell orders found"
      :empty-description="!canUpdateSellOrders ? 'There are currently no sell orders matching your criteria.' : 'Get started by creating your first sell order to track customer items.'"
      create-button-text="Create First SO"
      :column-span="hasSellOrderActions ? 6 : 5"
      @filter-change="onFilterChange"
      @create="openCreateModal"
      @prev-page="prevPage"
      @next-page="nextPage"
    >
      <!-- ================= MOBILE CARDS SLOT ================= -->
      <template #mobile-cards>
        <div
          v-for="so in sellOrders"
          :key="so.id"
          @click="navigateToSO(so.id)"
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
                <p class="font-bold text-slate-900 dark:text-white text-base leading-tight">{{ so.so_number }}</p>
                <p class="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1 flex items-center gap-1">
                  <User class="w-3.5 h-3.5 text-slate-400" />
                  {{ formatCustomerName(so.customer) }}
                </p>
                <div class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                  <Calendar class="w-3 h-3 text-slate-400" />
                  <span>{{ formatDateTime(so.created_at).date }}</span>
                  <span v-if="formatDateTime(so.created_at).time" class="text-slate-400 dark:text-slate-600">•</span>
                  <span>{{ formatDateTime(so.created_at).time }}</span>
                </div>
              </div>
            </div>
            <StatusBadge :status="so.status" />
          </div>

          <div class="flex justify-between items-end mt-4">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">Amount</p>
              <p class="font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                {{ formatCurrency(so.total_amount) }}
              </p>
            </div>

            <!-- Dynamic Actions -->
            <div v-if="hasSellOrderActions" class="flex items-center gap-1 -mr-2" @click.stop>
              <button
                v-if="canUpdateSellOrders && so.status === 'DRAFT'"
                @click="openTransitionModal(so, 'CONFIRMED')"
                class="p-2 text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 rounded-full hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Confirm Order"
              >
                <Send class="w-4 h-4" />
              </button>

              <button
                v-if="canUpdateSellOrders && so.status === 'CONFIRMED'"
                @click="openTransitionModal(so, 'FULLFILLED')"
                class="p-2 text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Fulfill Order"
              >
                <CheckCircle class="w-4 h-4" />
              </button>

              <AsyncButton
                v-if="canDeleteSellOrders && (so.status === 'DRAFT' || so.status === 'CANCELLED')"
                :action="() => deleteSO(so)"
                class="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-400/10 transition-colors border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Delete"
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
        <th class="w-[20%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">SO Number</th>
        <th class="w-[25%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Customer</th>
        <th class="w-[16%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Status</th>
        <th class="w-[12%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Amount</th>
        <th v-if="hasSellOrderActions" class="w-[9%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-right">Actions</th>
      </template>

      <!-- ================= DESKTOP TABLE ROWS SLOT ================= -->
      <template #desktop-rows>
        <tr
          v-for="so in sellOrders"
          :key="so.id"
          @click="navigateToSO(so.id)"
          class="group hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
        >
          <td class="px-6 py-4 relative">
            <div class="absolute left-0 top-0 bottom-0 w-1 bg-brand-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ formatDateTime(so.created_at).date }}
              </span>
              <span class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                {{ formatDateTime(so.created_at).time }}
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
                  {{ so.so_number }}
                </p>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider truncate">
                  ID: {{ so.id.slice(0, 8) }}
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
                  {{ formatCustomerName(so.customer) }}
                </p>
                <p v-if="so.customer?.email" class="text-xs text-slate-400 dark:text-slate-500 truncate">
                  {{ so.customer?.email }}
                </p>
              </div>
            </div>
          </td>

          <td class="px-6 py-4">
            <StatusBadge :status="so.status" />
          </td>

          <td class="px-6 py-4">
            <span class="font-mono text-sm font-bold text-slate-700 dark:text-slate-200">
              {{ formatCurrency(so.total_amount) }}
            </span>
          </td>

          <td v-if="hasSellOrderActions" class="px-6 py-4 text-right">
            <div class="flex items-center justify-end gap-1" @click.stop>
              <button
                v-if="canUpdateSellOrders && so.status === 'DRAFT'"
                @click="openTransitionModal(so, 'CONFIRMED')"
                class="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all transform active:scale-95 border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Confirm Order"
              >
                <Send class="w-4 h-4" />
              </button>

              <button
                v-if="canUpdateSellOrders && so.status === 'CONFIRMED'"
                @click="openTransitionModal(so, 'FULLFILLED')"
                class="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all transform active:scale-95 border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Fulfill Order"
              >
                <CheckCircle class="w-4 h-4" />
              </button>

              <AsyncButton
                v-if="canDeleteSellOrders && (so.status === 'DRAFT' || so.status === 'CANCELLED')"
                :action="() => deleteSO(so)"
                class="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-all transform active:scale-95 border-0 cursor-pointer flex items-center justify-center bg-transparent"
                title="Delete sell order"
              >
                <Trash2 class="w-4 h-4" />
              </AsyncButton>
            </div>
          </td>
        </tr>
      </template>
    </BaseTable>

    <SellOrderCreateModal
      v-if="canUpdateSellOrders"
      :is-open="isCreateModalOpen"
      :workspace-id="workspaceId"
      @close="isCreateModalOpen = false"
      @created="onSOCreated"
    />

    <!-- Status Transition Modal -->
    <StatusTransitionModal
      v-if="canUpdateSellOrders"
      :is-open="isTransitionModalOpen"
      :workspace-id="workspaceId"
      :target-status="transitionTargetStatus"
      :require-bin="transitionTargetStatus === 'FULLFILLED'"
      @close="isTransitionModalOpen = false"
      @confirm="handleTransitionConfirmed"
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

import BaseTable from "@/components/ui/table/BaseTable.vue"
import AsyncButton from "@/components/layout/AsyncButton.vue"
import SellOrderCreateModal from "../components/SellOrderCreateModal.vue"
import StatusTransitionModal from "../components/StatusTransitionModal.vue"

import { sellOrderService } from "../services/sell_order.service"
import type { SellOrder, SellOrderStatus } from "../types/sell_order.types"
import type { TableFilter } from "@/components/ui/table/types/filter.types.ts"
import { formatCurrency } from "@/utils/currencyFormatter.ts"
import { formatDateTime } from "@/utils/dateFormatter.ts"
import { useAuthStore } from "@/features/auth/services/auth.store"

// --- Helper Components ---
const StatusBadge = (props: { status: string }) => {
  const getStyle = () => {
    switch (props.status.toUpperCase()) {
      case 'DRAFT': return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
      case 'CONFIRMED': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
      case 'FULLFILLED': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
      default: return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
    }
  }

  return h('span', {
    class: `inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStyle()}`
  }, [
    h('span', { class: 'w-1 h-1 rounded-full bg-current opacity-75 mr-1.5' }),
    props.status
  ])
}

// --- Logic ---

const route = useRoute()
const router = useRouter()
const workspaceId = route.params.workspaceId as string
const authStore = useAuthStore()

const canReadSellOrders = computed(() =>
  authStore.canReadModule("sell_orders")
)
const canUpdateSellOrders = computed(() =>
  authStore.canUpdateModule("sell_orders")
)
const canDeleteSellOrders = computed(() =>
  authStore.canDeleteModule("sell_orders")
)
const hasSellOrderActions = computed(() =>
  canUpdateSellOrders.value || canDeleteSellOrders.value
)

const { confirm } = useConfirm()
const { showToast } = useToast()

const sellOrders = ref<SellOrder[]>([])
const tableFilters = ref<TableFilter[]>([])
const selectedFilters = ref<Record<string, any>>({ status: '' })

const isLoading = ref(true)
const isCreateModalOpen = ref(false)

// Status Transition Modal State
const isTransitionModalOpen = ref(false)
const selectedOrderForTransition = ref<SellOrder | null>(null)
const transitionTargetStatus = ref<SellOrderStatus>('CONFIRMED')

const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalItems = ref(0)

const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / itemsPerPage.value)))

const formatCustomerName = (customer?: { first_name?: string; last_name?: string | null; email?: string } | null) => {
  if (!customer) return "Unknown Customer"
  const first = customer.first_name || ""
  const last = customer.last_name || ""
  const fullName = `${first} ${last}`.trim()
  return fullName || "Unnamed Customer"
}

const fetchSellOrders = async (searchVal = searchQuery.value) => {
  if (!canReadSellOrders.value) {
    sellOrders.value = []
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

    const data = await sellOrderService.getAll(
      workspaceId,
      currentPage.value,
      itemsPerPage.value,
      requestFilters
    )

    sellOrders.value = data.items || []
    totalItems.value = data.total || 0

    if (data.filters) {
      tableFilters.value = data.filters
    }
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.detail ||
      err.message ||
      "An unexpected error occurred"

    const displayMessage = Array.isArray(errorMessage)
      ? errorMessage[0].msg
      : errorMessage

    showToast(displayMessage, "error")
  }
}

const onSearchTriggered = async (term: string) => {
  if (!canReadSellOrders.value) return
  currentPage.value = 1
  await fetchSellOrders(term)
}

const onFilterChange = async () => {
  if (!canReadSellOrders.value) return
  currentPage.value = 1
  isLoading.value = true
  await fetchSellOrders()
  isLoading.value = false
}

const { searchQuery, isSearching } = useSearch(onSearchTriggered)
const isTableLoading = computed(() => isLoading.value || isSearching.value)

const nextPage = async () => {
  if (!canReadSellOrders.value || currentPage.value >= totalPages.value) return
  currentPage.value++
  isLoading.value = true
  await fetchSellOrders()
  isLoading.value = false
}

const prevPage = async () => {
  if (!canReadSellOrders.value || currentPage.value <= 1) return
  currentPage.value--
  isLoading.value = true
  await fetchSellOrders()
  isLoading.value = false
}

const navigateToSO = (id: string) => {
  if (!canReadSellOrders.value) return
  router.push({ name: "sell-order-details", params: { workspaceId, id } })
}

const openCreateModal = () => {
  if (!canUpdateSellOrders.value) return
  isCreateModalOpen.value = true
}

const openTransitionModal = (so: SellOrder, nextStatus: SellOrderStatus) => {
  if (!canUpdateSellOrders.value) return
  selectedOrderForTransition.value = so
  transitionTargetStatus.value = nextStatus
  isTransitionModalOpen.value = true
}

const handleTransitionConfirmed = async (payload?: { binId?: string }) => {
  if (!canUpdateSellOrders.value || !selectedOrderForTransition.value) return
  const so = selectedOrderForTransition.value
  const nextStatus = transitionTargetStatus.value

  try {
    await sellOrderService.update(workspaceId, so.id, {
      status: nextStatus,
      bin_id: payload?.binId
    })

    showToast(`SO successfully moved to ${nextStatus}`, "success")
    so.status = nextStatus
    isTransitionModalOpen.value = false
    selectedOrderForTransition.value = null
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

const deleteSO = async (so: SellOrder) => {
  if (!canDeleteSellOrders.value) return

  const confirmed = await confirm({
    title: "Delete Sell Order",
    message: `Are you sure you want to delete sell order ${so.so_number}? This action cannot be undone.`,
    confirmText: "Delete",
    cancelText: "Cancel",
    variant: "danger"
  })

  if (!confirmed || !canDeleteSellOrders.value) return

  try {
    await sellOrderService.delete(workspaceId, so.id)
    sellOrders.value = sellOrders.value.filter((s) => s.id !== so.id)
    totalItems.value = Math.max(0, totalItems.value - 1)
    showToast("Sell order deleted successfully", "success")

    if (sellOrders.value.length === 0 && currentPage.value > 1) {
      prevPage()
    }
  } catch (error: any) {
    console.error(error)
    showToast("Failed to delete sell order", "error")
    throw error
  }
}

const onSOCreated = (so: SellOrder) => {
  if (!canUpdateSellOrders.value || !canReadSellOrders.value) return
  sellOrders.value.unshift(so)
  totalItems.value++
  navigateToSO(so.id)
}

onMounted(async () => {
  if (!canReadSellOrders.value) {
    isLoading.value = false
    return
  }

  isLoading.value = true
  try {
    await fetchSellOrders()
  } finally {
    isLoading.value = false
  }
})
</script>
