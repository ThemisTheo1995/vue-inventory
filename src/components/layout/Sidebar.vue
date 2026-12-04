
<template>
  <aside
    :class="[
      'relative hidden md:flex h-full min-h-0 shrink-0 flex-col',
      'border-r border-slate-200/80 dark:border-slate-800/80',
      'bg-white dark:bg-slate-900',
      'transition-[width] duration-300 ease-in-out',
      'z-40',
      collapsed ? 'w-[76px]' : 'w-[260px]',
    ]"
  >
    <button
      type="button"
      @click="collapsed = !collapsed"
      :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      class="absolute -right-3.5 top-12 z-40
             flex h-7 w-7 items-center justify-center
             rounded-full border border-slate-200 dark:border-slate-700
             bg-white dark:bg-slate-800
             text-slate-400 hover:text-brand-600 dark:hover:text-brand-400
             shadow-sm hover:shadow-md
             transition-all duration-200 hover:scale-105"
    >
      <ChevronRight
        v-if="collapsed"
        class="w-4 h-4"
      />

      <ChevronLeft
        v-else
        class="w-4 h-4"
      />
    </button>

    <SidebarBrand :collapsed="collapsed" />

    <SidebarProfile :collapsed="collapsed" />

    <SidebarNavigation :collapsed="collapsed" />

    <SidebarFooter
      :collapsed="collapsed"
      :is-dark="isDark"
      @toggle-dark="emit('toggle-dark')"
    />
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'

import SidebarBrand from './sidebar/SidebarBrand.vue'
import SidebarProfile from './sidebar/SidebarProfile.vue'
import SidebarNavigation from './sidebar/SidebarNavigation.vue'
import SidebarFooter from './sidebar/SidebarFooter.vue'

defineProps<{
  isDark: boolean
}>()

const emit = defineEmits<{
  (event: 'toggle-dark'): void
}>()

const collapsed = ref(false)
</script>
