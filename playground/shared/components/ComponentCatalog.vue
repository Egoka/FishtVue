<script setup lang="ts">
  import { catalog } from "../catalog"
  defineProps<{ calendarDay?: string; dialogTeleport?: string }>()
</script>

<template>
  <section v-for="group in catalog" :key="group.title" class="mt-8 space-y-12 w-full">
    <h2
      :id="group.title.toLowerCase()"
      class="scroll-mt-24 font-asap tracking-wide font-semibold mb-2.5 text-3xl mt-12 ml-6 text-neutral-700 dark:text-neutral-200">
      <a :href="'#' + group.title.toLowerCase()">{{ group.title }}</a>
    </h2>
    <p class="my-5 leading-7 text-pretty text-neutral-700 dark:text-neutral-400">{{ group.description }}</p>
    <div class="px-2 md:px-18 pb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div
        v-for="item in group.items"
        :id="'card-' + item.slug"
        :key="item.slug"
        :class="[
          'relative min-w-0 text-slate-600 dark:text-neutral-200 group flex flex-col items-start p-6',
          'rounded-xl border border-stone-200 dark:border-stone-800 hover:border-theme-400/80 hover:dark:border-theme-800/40',
          'bg-gray-200/50 hover:bg-stone-200/50 dark:bg-stone-900/50 dark:hover:bg-stone-950/50 transition-all duration-500',
          item.wide && 'sm:col-span-2'
        ]">
        <div>
          <RouterLink
            :to="'/components/' + item.slug"
            class="block pr-6 font-semibold text-lg mb-1 after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-theme-600">
            {{ item.name }}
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
          <div class="text-stone-600 dark:text-stone-400 font-medium">{{ item.subtitle }}</div>
        </div>
        <div v-if="item.demo" class="relative max-w-full flex justify-center flex-shrink-0 mx-auto mt-4" @click.stop>
          <component
            :is="item.demo"
            v-bind="
              item.slug === 'calendar'
                ? { day: calendarDay }
                : item.slug === 'dialog'
                  ? { teleport: dialogTeleport }
                  : {}
            " />
        </div>
      </div>
    </div>
  </section>
</template>
