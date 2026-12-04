
<template>
  <div class="mx-3 pb-3 mb-1 border-b border-slate-200 dark:border-slate-700/60">
    <RouterLink
      :to="{ name: 'workspace-user' }"
      :class="[
        'group flex items-center gap-3 rounded-xl p-2 -mx-1 transition-colors duration-200',
        'hover:bg-slate-50 dark:hover:bg-slate-800/70',
        collapsed ? 'justify-center' : '',
      ]"
    >
      <div
        class="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl
               bg-brand-500/10 dark:bg-brand-500/20
               text-brand-600 dark:text-brand-400
               font-bold text-sm select-none
               group-hover:bg-brand-500/20 dark:group-hover:bg-brand-500/30
               transition-colors"
        :title="collapsed ? profileTitle : undefined"
      >
        {{ initials }}
      </div>

      <div
        v-if="!collapsed"
        class="min-w-0 flex-1"
      >
        <p
          class="text-sm font-semibold text-slate-900 dark:text-white truncate
                 group-hover:text-brand-600 dark:group-hover:text-brand-400
                 transition-colors"
          :title="fullName"
        >
          {{ fullName }}
        </p>

        <p
          class="mt-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate"
          :title="currentUser?.email"
        >
          {{ currentUser?.email }}
        </p>
      </div>
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'

import { useAuthStore } from '@/features/auth/services/auth.store'

defineProps<{
  collapsed: boolean
}>()

const authStore = useAuthStore()
const { user: currentUser } = storeToRefs(authStore)

const fullName = computed(() => {
  if (!currentUser.value) return 'Workspace User'

  return [
    currentUser.value.first_name,
    currentUser.value.last_name,
  ]
    .filter(Boolean)
    .join(' ') || currentUser.value.email
})

const initials = computed(() => {
  if (!currentUser.value) return 'U'

  const first = currentUser.value.first_name?.trim().charAt(0) ?? ''
  const last = currentUser.value.last_name?.trim().charAt(0) ?? ''

  return `${first}${last}`.toUpperCase() || 'U'
})

const profileTitle = computed(() => {
  if (!currentUser.value) return 'Workspace profile'

  return `${fullName.value} (${currentUser.value.email})`
})
</script>
