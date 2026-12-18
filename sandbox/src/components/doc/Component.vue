<script setup lang="ts">
  import { cn } from "@/composables/tailwindHandler"
  import { useSlots } from "vue"

  interface ProseComponent {
    id: string
    title: string
    subtitle: string
    link: string
    class?: string
  }

  const props = defineProps<ProseComponent>()
  const slots = useSlots()
</script>

<template>
  <div
    :id="props.id"
    :class="
      cn(
        'relative min-w-0 text-slate-600 dark:text-neutral-200',
        'group flex flex-col items-start p-6',
        'rounded-xl border border-stone-200 dark:border-stone-800 hover:border-theme-400/80 hover:dark:border-theme-800/40',
        'bg-gray-200/50 hover:bg-stone-200/50 dark:bg-stone-900/50 dark:hover:bg-stone-950/50',
        'transition-all duration-500',
        props.class
      )
    ">
    <div>
      <RouterLink
        :to="props.link"
        class="block pr-6 font-semibold text-lg mb-1 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-theme-600">
        {{ title }}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="absolute right-5 top-6 size-5 text-theme-700 dark:text-theme-300 motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <path d="M6 18 18 6M6 6h12v12" />
        </svg>
      </RouterLink>
      <div class="text-stone-600 dark:text-stone-400 font-medium">{{ subtitle }}</div>
    </div>
    <div v-if="slots?.default" class="relative max-w-full flex justify-center flex-shrink-0 mx-auto mt-4">
      <slot />
    </div>
  </div>
</template>
