
<template>
  <div
    class="shrink-0 p-3 border-t border-slate-200/80 dark:border-slate-800/80
           bg-slate-50/50 dark:bg-slate-900/70 space-y-3"
  >
    <UsageIndicator
      :collapsed="collapsed"
      :api-used="72400"
      :api-total="100000"
      :listings-used="842"
      :listings-total="1000"
    />

    <div
      :class="[
        'gap-2',
        collapsed ? 'flex flex-col' : 'grid grid-cols-2',
      ]"
    >
      <button
        type="button"
        @click="emit('toggle-dark')"
        :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
        :aria-label="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
        :class="[
          'group flex min-w-0 items-center justify-center rounded-xl',
          'border border-slate-200/80 dark:border-slate-700',
          'bg-white dark:bg-slate-800',
          'text-slate-700 dark:text-slate-300',
          'hover:border-slate-300 dark:hover:border-slate-600',
          'hover:shadow-sm transition-all duration-200',
          collapsed ? 'p-3' : 'gap-2 px-2 py-2.5',
        ]"
      >
        <component
          :is="isDark ? Sun : Moon"
          class="w-4 h-4 shrink-0 text-slate-500 group-hover:text-brand-500 transition-colors"
        />

        <span
          v-if="!collapsed"
          class="text-xs font-semibold truncate"
        >
          {{ isDark ? 'Light mode' : 'Dark mode' }}
        </span>
      </button>

      <button
        type="button"
        @click="handleLogout"
        :disabled="isLoggingOut"
        :title="collapsed ? 'Logout' : undefined"
        :aria-label="isLoggingOut ? 'Logging out' : 'Logout'"
        :class="[
          'group flex min-w-0 items-center justify-center rounded-xl',
          'border transition-all duration-200',
          collapsed ? 'p-3' : 'gap-2 px-2 py-2.5',
          isLoggingOut
            ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
            : 'border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50 dark:border-red-900/80 dark:bg-red-500/5 dark:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-500/10',
        ]"
      >
        <LogOut
          :class="[
            'w-4 h-4 shrink-0 transition-transform duration-200',
            isLoggingOut
              ? 'animate-pulse'
              : 'group-hover:-translate-x-0.5',
          ]"
        />

        <span
          v-if="!collapsed"
          class="text-xs font-semibold truncate"
        >
          {{ isLoggingOut ? 'Logging out…' : 'Logout' }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import {
  Moon,
  Sun,
  LogOut,
} from 'lucide-vue-next'

import { authService } from '@/features/auth/services/auth.service'
import UsageIndicator from '@/features/settings/components/UsageIndicator.vue'

defineProps<{
  collapsed: boolean
  isDark: boolean
}>()

const emit = defineEmits<{
  (event: 'toggle-dark'): void
}>()

const isLoggingOut = ref(false)

const handleLogout = async () => {
  if (isLoggingOut.value) return

  try {
    isLoggingOut.value = true
    await authService.logout()
  } finally {
    isLoggingOut.value = false
  }
}
</script>
