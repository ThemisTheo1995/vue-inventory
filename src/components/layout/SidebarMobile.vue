
<template>
  <Teleport to="body">
    <Transition name="sidebar-overlay">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[100] md:hidden"
      >
        <button
          type="button"
          aria-label="Close navigation"
          class="absolute inset-0 h-full w-full cursor-default bg-slate-950/50 backdrop-blur-[2px]"
          @click="emit('close')"
        />

        <Transition name="sidebar-drawer" appear>
          <aside
            v-if="isOpen"
            class="absolute inset-y-0 left-0 flex h-full w-[min(86vw,320px)] max-w-full flex-col
                   border-r border-slate-200 dark:border-slate-800
                   bg-white dark:bg-slate-900 shadow-2xl"
            aria-label="Mobile navigation"
          >
            <div
              class="flex h-16 shrink-0 items-center justify-between
                     border-b border-slate-200/80 dark:border-slate-800/80
                     px-4"
            >
              <SidebarBrand :collapsed="false" />

              <button
                type="button"
                @click="emit('close')"
                aria-label="Close navigation"
                class="flex h-9 w-9 items-center justify-center rounded-xl
                       text-slate-500 hover:bg-slate-100 hover:text-slate-900
                       dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white
                       transition-colors"
              >
                <X class="h-5 w-5" />
              </button>
            </div>

            <SidebarProfile :collapsed="false" />

            <SidebarNavigation
              :collapsed="false"
              @navigate="emit('close')"
            />

            <SidebarFooter
              :collapsed="false"
              :is-dark="isDark"
              @toggle-dark="emit('toggle-dark')"
            />
          </aside>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  Teleport,
  Transition,
} from 'vue'

import { X } from 'lucide-vue-next'

import SidebarBrand from './sidebar/SidebarBrand.vue'
import SidebarProfile from './sidebar/SidebarProfile.vue'
import SidebarNavigation from './sidebar/SidebarNavigation.vue'
import SidebarFooter from './sidebar/SidebarFooter.vue'

defineProps<{
  isOpen: boolean
  isDark: boolean
}>()

const emit = defineEmits<{
  (event: 'close'): void
  (event: 'toggle-dark'): void
}>()
</script>

<style scoped>
.sidebar-overlay-enter-active,
.sidebar-overlay-leave-active {
  transition: opacity 220ms ease;
}

.sidebar-overlay-enter-from,
.sidebar-overlay-leave-to {
  opacity: 0;
}

.sidebar-drawer-enter-active,
.sidebar-drawer-leave-active {
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.sidebar-drawer-enter-from,
.sidebar-drawer-leave-to {
  transform: translateX(-100%);
}
</style>
