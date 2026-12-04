
<template>
  <nav class="flex-1 px-3 py-1 overflow-y-auto no-scrollbar space-y-3">
    <div
      v-for="(group, idx) in visibleGroups"
      :key="group.id"
      class="space-y-0.5"
    >
      <div class="px-2">
        <span
          v-if="!collapsed"
          class="block text-[10px] font-bold tracking-wider text-slate-400/80 dark:text-slate-500/80 uppercase select-none pb-1 pt-1.5"
        >
          {{ group.label }}
        </span>

        <hr
          v-else-if="idx > 0"
          class="border-slate-100 dark:border-slate-800/60 my-2"
        />
      </div>

      <router-link
        v-for="item in group.items"
        :key="item.name"
        :to="{ name: item.name, query: $route.query }"
        custom
        v-slot="{ href, navigate, isActive, isExactActive }"
      >
        <a
          :href="href"
          @click="handleNavigation($event, navigate)"
          :class="[
            'group relative flex items-center rounded-xl text-sm font-medium transition-all duration-200',
            collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
            isLinkActive(item.name, isActive, isExactActive)
              ? 'bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
          ]"
        >
          <div
            v-if="isLinkActive(item.name, isActive, isExactActive) && !collapsed"
            class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-brand-500 rounded-r-full"
          />

          <component
            :is="item.icon"
            :stroke-width="isLinkActive(item.name, isActive, isExactActive) ? 2.5 : 2"
            :class="[
              'w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110',
              isLinkActive(item.name, isActive, isExactActive)
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
            ]"
          />

          <span v-if="!collapsed" class="truncate">
            {{ item.label }}
          </span>
        </a>
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/features/auth/services/auth.store'
import { navigationGroups } from './navigation'

defineProps<{
  collapsed: boolean
}>()

const emit = defineEmits<{
  (event: 'navigate'): void
}>()

const authStore = useAuthStore()

const visibleGroups = computed(() =>
  navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        authStore.canReadModule(item.module),
      ),
    }))
    .filter((group) => group.items.length > 0),
)

const isLinkActive = (
  itemName: string,
  isActive: boolean,
  isExactActive: boolean,
) => {
  if (itemName === 'dashboard') {
    return isExactActive
  }

  return isActive
}

const handleNavigation = (
  event: MouseEvent,
  navigate: (event?: MouseEvent) => void,
) => {
  // Preserve Vue Router's event handling.
  // This prevents a native browser navigation/reload.
  navigate(event)

  emit('navigate')
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
