
<template>
  <Teleport to="body">
    <div
      v-if="isOpen && !isReadOnly"
      class="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
      @click.self="closeModal"
    >
      <div class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-full max-w-lg max-h-[90vh] rounded-2xl shadow-xl overflow-hidden animate-slide-up-fade flex flex-col">
        <div class="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300">
              <UserPlus class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-black text-lg text-slate-900 dark:text-white">Invite Workspace Member</h3>
              <p class="text-xs font-medium text-slate-400">Grant scoped framework controls instantly</p>
            </div>
          </div>

          <button
            @click="closeModal"
            class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <form
          ref="formRef"
          @submit.prevent
          class="p-6 space-y-5 overflow-y-auto"
        >
          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Email Address
            </label>

            <input
              type="email"
              required
              v-model="inviteForm.email"
              placeholder="colleague@company.com"
              class="w-full text-sm bg-transparent border border-slate-200 dark:border-slate-700 focus:border-slate-400 dark:focus:border-slate-500 rounded-xl px-4 py-3 outline-none transition focus:ring-4 focus:ring-slate-500/5 text-slate-900 dark:text-white"
            />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Assign Workspace Access Role
            </label>

            <div class="space-y-2.5">
              <div
                v-for="(role, key) in roles"
                :key="key"
                @click="inviteForm.role = key"
                :class="[
                  'p-3.5 border-2 rounded-xl flex items-start gap-3 cursor-pointer transition select-none',
                  inviteForm.role === key
                    ? roleColors[key].activeCard
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-transparent'
                ]"
              >
                <div
                  :class="[
                    'mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors shrink-0',
                    inviteForm.role === key
                      ? roleColors[key].activeRadioBorder
                      : 'border-slate-300 dark:border-slate-600'
                  ]"
                >
                  <div
                    v-if="inviteForm.role === key"
                    :class="['w-2 h-2 rounded-full', roleColors[key].activeRadioDot]"
                  />
                </div>

                <div class="space-y-0.5">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-bold text-slate-900 dark:text-white">
                      {{ role.name }}
                    </span>

                    <span
                      :class="[
                        'text-[10px] px-1.5 py-0.2 rounded-md font-bold uppercase border tracking-wide',
                        getRoleStyles(key)
                      ]"
                    >
                      {{ key }}
                    </span>
                  </div>

                  <p class="text-xs font-medium text-slate-400 dark:text-slate-500 leading-normal">
                    {{ role.description }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- MIXED module permissions -->
          <div
            v-if="inviteForm.role === 'mixed'"
            class="space-y-3 pt-2"
          >
            <div>
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Module Permissions
              </label>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Configure the access level independently for each module. Unselected modules have no access.
              </p>
            </div>

            <div class="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div class="grid grid-cols-[1fr_125px] gap-3 px-3 py-2.5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Module
                </span>
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Access
                </span>
              </div>

              <div
                v-for="module in modules"
                :key="module.value"
                class="grid grid-cols-[1fr_125px] gap-3 items-center px-3 py-2.5 border-b last:border-b-0 border-slate-100 dark:border-slate-700/60"
              >
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {{ module.label }}
                </span>

                <select
                  v-model="getModulePermission(module.value).permission"
                  class="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-slate-400 dark:focus:border-slate-500 transition cursor-pointer"
                >
                  <option value="no_access">No access</option>
                  <option value="read">Read</option>
                  <option value="update">Update</option>
                </select>
              </div>
            </div>
          </div>

          <p
            v-if="submissionError"
            class="text-xs font-medium text-red-600 dark:text-red-400"
          >
            {{ submissionError }}
          </p>

          <div class="flex items-center gap-3 pt-2">
            <button
              type="button"
              @click="closeModal"
              class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 text-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition cursor-pointer"
            >
              Cancel
            </button>

            <AsyncButton
              :action="handleSubmit"
              class="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-bold text-sm transition shadow-sm cursor-pointer flex items-center justify-center"
            >
              Send Invitation
            </AsyncButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { UserPlus, X } from 'lucide-vue-next'
import { roles, roleColors, getRoleStyles } from '../roles'
import type {
  InvitePayload,
  ModulePermission,
  Role,
  WorkspaceModule,
} from '../types'
import AsyncButton from '@/components/layout/AsyncButton.vue'

const props = defineProps<{
  isOpen: boolean
  isReadOnly: boolean
  submit: (payload: InvitePayload) => Promise<void>
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const modules: { value: WorkspaceModule; label: string }[] = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'bins', label: 'Bins' },
  { value: 'items', label: 'Items' },
  { value: 'inventory', label: 'Inventory' },
  { value: 'purchase_orders', label: 'Purchase Orders' },
  { value: 'sell_orders', label: 'Sell Orders' },
  { value: 'customers', label: 'Customers' },
  { value: 'suppliers', label: 'Suppliers' },
  { value: 'settings', label: 'Settings' },
]

const createDefaultPermissions = (): ModulePermission[] =>
  modules.map((module) => ({
    module: module.value,
    permission: 'read',
  }))

const formRef = ref<HTMLFormElement | null>(null)
const submissionError = ref('')

const inviteForm = ref<{
  email: string
  role: Role
  permissions: ModulePermission[]
}>({
  email: '',
  role: 'read_only',
  permissions: createDefaultPermissions(),
})

const getModulePermission = (
  module: WorkspaceModule,
): ModulePermission => {
  const permission = inviteForm.value.permissions.find(
    (item) => item.module === module,
  )

  if (permission) {
    return permission
  }

  const newPermission: ModulePermission = {
    module,
    permission: 'no_access',
  }

  inviteForm.value.permissions.push(newPermission)

  return newPermission
}

// Reset form when modal opens.
watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      inviteForm.value = {
        email: '',
        role: 'read_only',
        permissions: createDefaultPermissions(),
      }
      submissionError.value = ''
    }
  },
)

const closeModal = () => emit('close')

const handleSubmit = async () => {
  submissionError.value = ''

  if (!formRef.value?.reportValidity()) {
    return
  }

  const payload: InvitePayload = {
    email: inviteForm.value.email.trim(),
    role: inviteForm.value.role,
  }

  if (inviteForm.value.role === 'mixed') {
    payload.permissions = inviteForm.value.permissions.map(
      (permission) => ({ ...permission }),
    )
  }

  try {
    await props.submit(payload)
  } catch (error) {
    submissionError.value =
      error instanceof Error
        ? error.message
        : 'Failed to send invitation. Please try again.'

    throw error
  }
}
</script>

<style scoped>
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slide-up-fade {
  0% { opacity: 0; transform: translateY(12px); }
  100% { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.animate-slide-up-fade {
  animation: slide-up-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
</style>
