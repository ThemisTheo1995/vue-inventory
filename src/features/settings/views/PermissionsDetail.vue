
<template>
  <div class="space-y-8 animate-slide-up-fade pb-16">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="space-y-2">
        <button
          @click="goBack"
          class="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft class="w-4 h-4" />
          Back to team permissions
        </button>

        <div>
          <h1 class="text-xl font-black text-slate-900 dark:text-white">
            Member access
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Manage this member's role and module permissions.
          </p>
        </div>
      </div>

      <div v-if="member" class="flex items-center gap-2">
        <span
          :class="[
            'px-2.5 py-1 rounded-lg text-xs font-bold border tracking-wide uppercase',
            member.status === 'active'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
          ]"
        >
          {{ member.status }}
        </span>
      </div>
    </div>

    <!-- Loading -->
    <div
      v-if="isLoading"
      class="bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl py-20 text-center"
    >
      <div
        class="inline-block w-8 h-8 border-4 border-slate-200 border-t-slate-900 dark:border-slate-700 dark:border-t-white rounded-full animate-spin mb-4"
      ></div>
      <p class="text-sm font-medium text-slate-500 dark:text-slate-400">
        Loading member details...
      </p>
    </div>

    <!-- Error -->
    <div
      v-else-if="loadError"
      class="bg-white dark:bg-slate-800/80 border border-red-200 dark:border-red-500/20 rounded-2xl p-6"
    >
      <div class="flex items-start gap-3">
        <AlertCircle class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        <div>
          <p class="text-sm font-bold text-slate-900 dark:text-white">
            Unable to load member
          </p>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {{ loadError }}
          </p>
          <button
            @click="fetchMember"
            class="mt-3 text-sm font-bold text-slate-900 dark:text-white hover:underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    </div>

    <!-- Member details -->
    <template v-else-if="member">
      <!-- Profile -->
      <section
        class="bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-sm"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-300 shrink-0"
          >
            <UserRound class="w-6 h-6" />
          </div>

          <div class="min-w-0">
            <h2 class="text-base font-bold text-slate-900 dark:text-white truncate">
              {{ member.name || 'Unnamed member' }}
            </h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 truncate">
              {{ member.email }}
            </p>
          </div>
        </div>
      </section>

      <!-- Role selection -->
      <section
        class="bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl overflow-hidden shadow-sm"
      >
        <div class="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50">
          <div class="flex items-center gap-2">
            <ShieldCheck class="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <h2 class="text-sm font-black text-slate-900 dark:text-white">
              System access role
            </h2>
          </div>

          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Select a predefined access profile or configure individual module permissions.
          </p>
        </div>

        <div class="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            v-for="(role, key) in roles"
            :key="key"
            type="button"
            :disabled="isReadOnly"
            @click="selectRole(key)"
            :class="[
              'text-left p-4 rounded-xl border transition',
              selectedRole === key
                ? roleCardStyles[key]
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
              isReadOnly ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
            ]"
          >
            <div class="flex items-center justify-between gap-3 mb-2">
              <span
                :class="[
                  'px-2.5 py-1 rounded-lg text-xs font-bold border tracking-wide uppercase',
                  getRoleStyles(key),
                ]"
              >
                {{ role.name }}
              </span>

              <span
                :class="[
                  'w-4 h-4 rounded-full border flex items-center justify-center shrink-0',
                  selectedRole === key
                    ? roleRadioBorderStyles[key]
                    : 'border-slate-300 dark:border-slate-600',
                ]"
              >
                <span
                  v-if="selectedRole === key"
                  :class="[
                    'w-2 h-2 rounded-full',
                    roleRadioDotStyles[key],
                  ]"
                ></span>
              </span>
            </div>

            <p class="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {{ role.description }}
            </p>
          </button>
        </div>
      </section>

      <!-- Mixed permissions -->
      <section
        v-if="selectedRole === 'mixed'"
        class="bg-white dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl overflow-hidden shadow-sm"
      >
        <div class="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-700/50">
          <div class="flex items-center gap-2">
            <SlidersHorizontal class="w-5 h-5 text-amber-500" />
            <h2 class="text-sm font-black text-slate-900 dark:text-white">
              Module permissions
            </h2>
          </div>

          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure the level of access this member has in each module.
          </p>
        </div>

        <div class="divide-y divide-slate-100 dark:divide-slate-700/50">
          <div
            v-for="module in modules"
            :key="module.value"
            class="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p class="text-sm font-bold text-slate-800 dark:text-slate-200">
                {{ module.label }}
              </p>
              <p class="text-xs text-slate-400 mt-0.5">
                {{ module.description }}
              </p>
            </div>

            <div class="sm:w-48 shrink-0">
              <select
                :value="getModulePermission(module.value)"
                :disabled="isReadOnly"
                @change="setModulePermission(module.value, $event)"
                class="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 font-semibold text-slate-700 dark:text-slate-300 outline-none transition focus:border-slate-400 dark:focus:border-slate-500 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="no_access">No Access</option>
                <option value="read">Read Only</option>
                <option value="update">Read &amp; Update</option>
              </select>
            </div>
          </div>
        </div>

        <div class="px-5 sm:px-6 py-4 bg-amber-50/50 dark:bg-amber-500/5 border-t border-amber-100 dark:border-amber-500/10">
          <p class="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            Delete permissions are reserved for Full Admin members. Module-level Update access allows creating and updating records, but not deleting them.
          </p>
        </div>
      </section>

      <!-- Predefined role explanation -->
      <section
        v-else
        class="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl p-5"
      >
        <div class="flex items-start gap-3">
          <Info class="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
          <div>
            <p class="text-sm font-bold text-slate-800 dark:text-slate-200">
              Predefined access profile
            </p>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              This role provides its predefined permissions across the workspace. Individual module permissions are not configurable for this profile.
            </p>
          </div>
        </div>
      </section>

      <!-- Save errors -->
      <div
        v-if="saveError"
        class="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/5 p-4"
      >
        <AlertCircle class="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
        <p class="text-sm text-red-700 dark:text-red-400">
          {{ saveError }}
        </p>
      </div>

      <!-- Actions -->
      <div
        class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <button
          @click="goBack"
          class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          Cancel
        </button>

        <button
          v-if="!isReadOnly"
          @click="saveChanges"
          :disabled="!hasChanges || isSaving"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-sm font-bold shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <LoaderCircle
            v-if="isSaving"
            class="w-4 h-4 animate-spin"
          />
          <Save v-else class="w-4 h-4" />
          {{ isSaving ? 'Saving changes...' : 'Save changes' }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertCircle,
  ArrowLeft,
  Info,
  LoaderCircle,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-vue-next'

import { permissionService } from '../services/permissions.service'
import type { WorkspaceMember } from '../services/permissions.service'
import { roles, getRoleStyles } from '../roles'
import type {
  ModulePermission,
  Role,
  WorkspaceModule,
  WorkspacePermission,
} from '../types'

const route = useRoute()
const router = useRouter()

const workspaceId = route.params.workspaceId as string
const workspaceUserId = route.params.workspaceUserId as string

const modules: {
  value: WorkspaceModule
  label: string
  description: string
}[] = [
  {
    value: 'dashboard',
    label: 'Dashboard',
    description: 'Workspace overview and key information.',
  },
  {
    value: 'bins',
    label: 'Bins',
    description: 'Manage warehouse bins and locations.',
  },
  {
    value: 'items',
    label: 'Items',
    description: 'Manage products and item records.',
  },
  {
    value: 'inventory',
    label: 'Inventory',
    description: 'View and manage stock levels and movements.',
  },
  {
    value: 'purchase_orders',
    label: 'Purchase Orders',
    description: 'Manage purchase orders and receiving.',
  },
  {
    value: 'sell_orders',
    label: 'Sell Orders',
    description: 'Manage sales orders and fulfilment.',
  },
  {
    value: 'customers',
    label: 'Customers',
    description: 'Manage customer records.',
  },
  {
    value: 'suppliers',
    label: 'Suppliers',
    description: 'Manage supplier records.',
  },
  {
    value: 'settings',
    label: 'Settings',
    description: 'Workspace settings and configuration.',
  },
]

const roleCardStyles: Record<Role, string> = {
  full_admin:
    'border-slate-900 bg-slate-50 ring-2 ring-slate-900/5 dark:border-white dark:bg-slate-700/30 dark:ring-white/5',
  edit_only:
    'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/10 dark:border-blue-500 dark:bg-blue-500/10',
  read_only:
    'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/10 dark:border-emerald-500 dark:bg-emerald-500/10',
  mixed:
    'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20 dark:border-amber-500 dark:bg-amber-500/10',
}

const roleRadioBorderStyles: Record<Role, string> = {
  full_admin: 'border-slate-900 dark:border-white',
  edit_only: 'border-blue-500',
  read_only: 'border-emerald-500',
  mixed: 'border-amber-500',
}

const roleRadioDotStyles: Record<Role, string> = {
  full_admin: 'bg-slate-900 dark:bg-white',
  edit_only: 'bg-blue-500',
  read_only: 'bg-emerald-500',
  mixed: 'bg-amber-500',
}

const isLoading = ref(true)
const isSaving = ref(false)
const loadError = ref('')
const saveError = ref('')

const member = ref<WorkspaceMember | null>(null)

const selectedRole = ref<Role>('read_only')
const permissions = ref<ModulePermission[]>([])

const initialRole = ref<Role>('read_only')
const initialPermissions = ref<ModulePermission[]>([])

const currentRole = (localStorage.getItem('role') || 'read_only') as Role

const isReadOnly = computed(
  () => !['full_admin', 'edit_only'].includes(currentRole),
)

const hasChanges = computed(() => {
  if (selectedRole.value !== initialRole.value) {
    return true
  }

  if (selectedRole.value !== 'mixed') {
    return false
  }

  return (
    JSON.stringify(permissions.value) !==
    JSON.stringify(initialPermissions.value)
  )
})

const clonePermissions = (
  source: ModulePermission[],
): ModulePermission[] =>
  source.map(({ module, permission }) => ({
    module,
    permission,
  }))

const createDefaultPermissions = (): ModulePermission[] =>
  modules.map((module) => ({
    module: module.value,
    permission: 'read',
  }))

const normalisePermissions = (
  existing: ModulePermission[] | undefined,
): ModulePermission[] =>
  modules.map((module) => {
    const permission = existing?.find(
      (item) => item.module === module.value,
    )

    return {
      module: module.value,
      permission: permission?.permission ?? 'no_access',
    }
  })

const fetchMember = async (): Promise<void> => {
  isLoading.value = true
  loadError.value = ''
  saveError.value = ''

  try {
    const data = await permissionService.getMember(
      workspaceId,
      workspaceUserId,
    )

    member.value = {
      ...data,
      role: data.role.toLowerCase() as Role,
      status: data.status.toLowerCase() as WorkspaceMember['status'],
    }

    selectedRole.value = member.value.role

    permissions.value =
      member.value.role === 'mixed'
        ? normalisePermissions(member.value.permissions)
        : []

    initialRole.value = selectedRole.value
    initialPermissions.value = clonePermissions(permissions.value)
  } catch (error) {
    console.error('Failed to load workspace member:', error)
    loadError.value = 'We could not retrieve this member. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const selectRole = (role: Role): void => {
  if (isReadOnly.value) return

  if (role === 'mixed' && permissions.value.length === 0) {
    permissions.value = createDefaultPermissions()
  }

  selectedRole.value = role
  saveError.value = ''
}

const getModulePermission = (
  module: WorkspaceModule,
): WorkspacePermission => {
  return (
    permissions.value.find((item) => item.module === module)?.permission ??
    'no_access'
  )
}

const setModulePermission = (
  module: WorkspaceModule,
  event: Event,
): void => {
  if (isReadOnly.value) return

  const value = (event.target as HTMLSelectElement)
    .value as WorkspacePermission

  const existing = permissions.value.find(
    (item) => item.module === module,
  )

  if (existing) {
    existing.permission = value
  } else {
    permissions.value.push({
      module,
      permission: value,
    })
  }

  saveError.value = ''
}

const saveChanges = async (): Promise<void> => {
  if (isReadOnly.value || !member.value || !hasChanges.value || isSaving.value) {
    return
  }

  isSaving.value = true
  saveError.value = ''

  try {
    const payload = {
      role: selectedRole.value,
      ...(selectedRole.value === 'mixed'
        ? { permissions: permissions.value }
        : {}),
    }

    const updatedMember = await permissionService.updateMember(
      workspaceId,
      workspaceUserId,
      payload,
    )

    member.value = {
      ...updatedMember,
      role: updatedMember.role.toLowerCase() as Role,
      status: updatedMember.status.toLowerCase() as WorkspaceMember['status'],
    }

    selectedRole.value = member.value.role

    permissions.value =
      member.value.role === 'mixed'
        ? normalisePermissions(member.value.permissions)
        : []

    initialRole.value = selectedRole.value
    initialPermissions.value = clonePermissions(permissions.value)
  } catch (error) {
    console.error('Failed to update workspace member:', error)
    saveError.value =
      'We could not save these changes. Please check your permissions and try again.'
  } finally {
    isSaving.value = false
  }
}

const goBack = (): void => {
  router.push({
    name: 'settings-permissions',
    params: { workspaceId },
  })
}

onMounted(fetchMember)
</script>

<style scoped>
@keyframes slide-up-fade {
  0% {
    opacity: 0;
    transform: translateY(12px);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-up-fade {
  animation: slide-up-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
</style>
