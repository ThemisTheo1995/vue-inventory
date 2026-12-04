
<template>
  <div class="space-y-6 pb-6 lg:pb-10 max-w-full mx-auto">
    <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          {{ $route.meta.title || 'Suppliers' }}
        </h1>
        <p class="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400">
          {{ $route.meta.description || 'Manage your supplier and vendor directory.' }}
        </p>
      </div>

      <div v-if="canUpdateSuppliers" class="flex items-center shrink-0">
        <button
          @click="isCreateModalOpen = true"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Add Supplier</span>
        </button>
      </div>
    </header>

    <BaseTable
      :items="suppliers"
      :is-loading="isTableLoading"
      :is-read-only="!canUpdateSuppliers"
      v-model:search-query="searchQuery"
      :is-searching="isSearching"
      search-placeholder="Search suppliers by name or email..."
      :current-page="currentPage"
      :total-pages="totalPages"
      :total-items="totalItems"
      :items-per-page="itemsPerPage"
      :column-span="hasSupplierActions ? 4 : 3"
      empty-title="No suppliers found"
      empty-description="Get started by adding your first vendor to the directory."
      create-button-text="Add First Supplier"
      @prev-page="prevPage"
      @next-page="nextPage"
      @create="isCreateModalOpen = true"
    >
      <template #mobile-cards>
        <div
          v-for="supplier in suppliers"
          :key="supplier.id"
          @click="navigateToSupplier(supplier.id)"
          class="relative p-4 sm:p-5 hover:bg-slate-100/60 dark:hover:bg-slate-800/60 active:bg-slate-200/60 dark:active:bg-slate-700/60 transition-colors cursor-pointer group bg-transparent"
        >
          <div class="flex justify-between items-start mb-3">
            <div class="flex items-center gap-3">
              <div class="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase shadow-sm border border-slate-200 dark:border-slate-700 group-hover:scale-105 transition-transform">
                {{ supplier.name.charAt(0).toUpperCase() }}
              </div>

              <div>
                <p class="font-bold text-slate-900 dark:text-white text-base leading-tight truncate">
                  {{ supplier.name }}
                </p>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
                  ID: {{ supplier.id.slice(0, 8) }}
                </p>
              </div>
            </div>
          </div>

          <div class="flex justify-between items-end mt-4">
            <div class="min-w-0">
              <div class="flex items-center gap-2 truncate pr-4">
                <Mail class="w-4 h-4 text-slate-400 shrink-0" />
                <span
                  class="font-mono text-sm font-bold truncate"
                  :class="supplier.email ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500 font-medium italic'"
                >
                  {{ supplier.email || '—' }}
                </span>
              </div>
              <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                {{ supplier.created_at ? formatDateTime(supplier.created_at).date : '—' }}
              </p>
            </div>

            <div v-if="canDeleteSuppliers" class="shrink-0" @click.stop>
              <AsyncButton
                :action="() => deleteSupplier(supplier)"
                class="p-2 -mr-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-100/60 dark:hover:bg-red-950/60 transition-colors bg-transparent border-0 cursor-pointer flex items-center justify-center"
                title="Archive supplier"
              >
                <Trash2 class="w-4 h-4" />
              </AsyncButton>
            </div>
          </div>
        </div>
      </template>

      <template #desktop-headers>
        <th class="w-[20%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Date Created
        </th>
        <th :class="[supplierColumnClass, 'px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500']">
          Supplier
        </th>
        <th :class="[emailColumnClass, 'px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500']">
          Email
        </th>
        <th v-if="canDeleteSuppliers" class="w-[10%] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 text-right">
          Actions
        </th>
      </template>

      <template #desktop-rows>
        <tr
          v-for="supplier in suppliers"
          :key="supplier.id"
          @click="navigateToSupplier(supplier.id)"
          class="group hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer bg-transparent"
        >
          <td class="px-6 py-4 relative">
            <div class="absolute left-0 top-0 bottom-0 w-1 bg-brand-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ formatDateTime(supplier.created_at).date }}
              </span>
              <span class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                {{ formatDateTime(supplier.created_at).time }}
              </span>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              <div class="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase shadow-sm border border-slate-200 dark:border-slate-700 group-hover:scale-105 transition-transform">
                {{ supplier.name.charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0">
                <p class="font-bold text-slate-900 dark:text-white text-sm truncate" :title="supplier.name">
                  {{ supplier.name }}
                </p>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider truncate">
                  ID: {{ supplier.id.slice(0, 8) }}
                </p>
              </div>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="flex items-center gap-2">
              <Mail class="w-4 h-4 text-slate-400 dark:text-slate-500 hidden xl:block shrink-0" />
              <span
                class="font-mono text-sm font-bold truncate"
                :class="supplier.email ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500 font-medium italic'"
                :title="supplier.email ?? 'No email provided'"
              >
                {{ supplier.email || '—' }}
              </span>
            </div>
          </td>

          <td v-if="canDeleteSuppliers" class="px-6 py-4 text-right">
            <div class="flex items-center justify-end" @click.stop>
              <AsyncButton
                :action="() => deleteSupplier(supplier)"
                class="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-100/60 dark:hover:bg-red-950/60 rounded-lg transition-all active:scale-95 bg-transparent border-0 cursor-pointer flex items-center justify-center"
                title="Archive supplier"
              >
                <Trash2 class="w-4 h-4" />
              </AsyncButton>
            </div>
          </td>
        </tr>
      </template>
    </BaseTable>

    <SupplierCreateModal
      v-if="canUpdateSuppliers"
      :is-open="isCreateModalOpen"
      :workspace-id="workspaceId"
      @close="isCreateModalOpen = false"
      @created="onSupplierCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { Plus, Trash2, Mail } from "lucide-vue-next"

import { useConfirm } from "@/composables/useConfirm"
import { useToast } from "@/composables/useToast"
import { useSearch } from "@/composables/useSearch"
import { useAuthStore } from "@/features/auth/services/auth.store"

import BaseTable from "@/components/ui/table/BaseTable.vue"
import AsyncButton from "@/components/layout/AsyncButton.vue"
import SupplierCreateModal from "../components/SupplierCreateModal.vue"

import { supplierService } from "../services/supplier.service"
import type { Supplier } from "../types/supplier.types"
import { formatDateTime } from "@/utils/dateFormatter"

const route = useRoute()
const router = useRouter()
const workspaceId = route.params.workspaceId as string

const authStore = useAuthStore()

const canReadSuppliers = computed(() =>
  authStore.canReadModule("suppliers")
)

const canUpdateSuppliers = computed(() =>
  authStore.canUpdateModule("suppliers")
)

const canDeleteSuppliers = computed(() =>
  authStore.canDeleteModule("suppliers")
)

const hasSupplierActions = computed(() =>
  canDeleteSuppliers.value
)

const { confirm } = useConfirm()
const { showToast } = useToast()

const suppliers = ref<Supplier[]>([])
const isLoading = ref(true)
const isCreateModalOpen = ref(false)

const currentPage = ref(1)
const itemsPerPage = ref(20)
const totalItems = ref(0)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(totalItems.value / itemsPerPage.value))
)

const supplierColumnClass = computed(() =>
  hasSupplierActions.value ? "w-[30%]" : "w-[35%]"
)

const emailColumnClass = computed(() =>
  hasSupplierActions.value ? "w-[35%]" : "w-[45%]"
)

const fetchSuppliers = async (searchVal = searchQuery.value) => {
  if (!canReadSuppliers.value) {
    suppliers.value = []
    totalItems.value = 0
    isLoading.value = false
    return
  }

  try {
    const data = await supplierService.getAll(
      workspaceId,
      searchVal,
      currentPage.value,
      itemsPerPage.value
    )

    suppliers.value = data.items || []
    totalItems.value = data.total || 0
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
  if (!canReadSuppliers.value) return

  currentPage.value = 1
  await fetchSuppliers(term)
}

const { searchQuery, isSearching } = useSearch(onSearchTriggered)

const isTableLoading = computed(() =>
  isLoading.value || isSearching.value
)

const nextPage = async () => {
  if (!canReadSuppliers.value) return
  if (currentPage.value >= totalPages.value) return

  currentPage.value++
  isLoading.value = true

  try {
    await fetchSuppliers()
  } finally {
    isLoading.value = false
  }
}

const prevPage = async () => {
  if (!canReadSuppliers.value) return
  if (currentPage.value <= 1) return

  currentPage.value--
  isLoading.value = true

  try {
    await fetchSuppliers()
  } finally {
    isLoading.value = false
  }
}

const navigateToSupplier = (id: string) => {
  if (!canReadSuppliers.value) return

  router.push({
    name: "supplier-details",
    params: { id }
  })
}

const deleteSupplier = async (supplier: Supplier) => {
  if (!canDeleteSuppliers.value) return

  const confirmed = await confirm({
    title: "Archive Supplier",
    message: `Are you sure you want to archive ${supplier.name}?`,
    confirmText: "Archive",
    cancelText: "Cancel",
    variant: "danger"
  })

  if (!confirmed || !canDeleteSuppliers.value) return

  try {
    await supplierService.delete(workspaceId, supplier.id)

    suppliers.value = suppliers.value.filter(
      (s) => s.id !== supplier.id
    )

    totalItems.value = Math.max(0, totalItems.value - 1)

    showToast("Supplier archived successfully", "success")

    if (suppliers.value.length === 0 && currentPage.value > 1) {
      await prevPage()
    }
  } catch (error) {
    console.error("Error deleting supplier:", error)
    showToast("Failed to archive supplier", "error")
    throw error
  }
}

const onSupplierCreated = (supplier: Supplier) => {
  if (!canUpdateSuppliers.value) return

  suppliers.value.unshift(supplier)
  totalItems.value++
  navigateToSupplier(supplier.id)
}

onMounted(async () => {
  isLoading.value = true

  try {
    await fetchSuppliers()
  } finally {
    isLoading.value = false
  }
})
</script>
