
<template>
  <div
    :class="[
      'h-16 shrink-0 flex items-center transition-all duration-300',
      collapsed ? 'justify-center px-2' : 'px-5',
    ]"
  >
    <RouterLink
      :to="{ name: 'dashboard' }"
      class="flex items-center min-w-0"
      aria-label="Aegis home"
    >
      <span
        v-if="collapsed"
        class="text-2xl font-black tracking-tighter text-slate-900 dark:text-white"
      >
        A<span class="text-brand-500">.</span>
      </span>

      <span
        v-else
        class="text-2xl font-black tracking-tighter text-slate-900 dark:text-white whitespace-nowrap"
      >
        Aegis<span class="text-brand-500">.</span>
      </span>
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  collapsed: boolean
}>()
</script>
