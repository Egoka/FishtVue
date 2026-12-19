<script setup lang="ts">
  import { useDark } from "@vueuse/core"
  import AppLogo from "@playground/components/Logo.vue"
  defineProps<{ title: string; slug: string }>()
  const dark = useDark()
</script>

<template>
  <div lang="ru" class="min-h-screen bg-[#f6f7f7] text-slate-900 dark:bg-neutral-950 dark:text-neutral-100">
    <header
      class="sticky top-0 z-30 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-black/10 dark:border-white/10">
      <div class="mx-auto max-w-[1240px] pl-3 sm:pl-7 pr-24 sm:pr-36 h-16 flex items-center gap-1 sm:gap-3">
        <RouterLink
          :to="'/#card-' + slug"
          class="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-400 hover:underline">
          <span class="sr-only min-[560px]:hidden">Все компоненты</span>
          <AppLogo class="size-6 fill-current" />
          <span class="hidden sm:inline">FishtVue</span>
          <span class="hidden min-[560px]:inline text-sm font-medium">Компоненты</span>
        </RouterLink>
        <span class="text-slate-400" aria-hidden="true">/</span>
        <span class="font-semibold truncate">{{ title }}</span>
        <div class="ml-auto whitespace-nowrap flex items-center gap-2">
          <slot name="actions" />
          <button
            type="button"
            class="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            :aria-label="dark ? 'Включить светлую тему' : 'Включить тёмную тему'"
            @click="dark = !dark">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              class="size-5"
              aria-hidden="true">
              <g v-if="dark">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
              </g>
              <path v-else d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
            </svg>
          </button>
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-[1240px] px-4 sm:px-7 pb-20">
      <slot />
    </main>
  </div>
</template>
