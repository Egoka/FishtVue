<script setup lang="ts">
  import { ref, watch } from "vue"
  import { useIntersectionObserver } from "@vueuse/core"
  import Button from "fishtvue/button"
  const props = defineProps<{ eager: boolean; id: string; title: string; description: string; changed: boolean }>()
  // Якоря существуют сразу. Уже открытые примеры сохраняют введённые данные при прокрутке.
  const section = ref<HTMLElement>()
  const ready = ref(props.eager)
  watch(
    () => props.eager,
    (eager) => {
      if (eager) ready.value = true
    }
  )
  const { stop } = useIntersectionObserver(
    section,
    ([entry]) => {
      if (entry?.isIntersecting) {
        ready.value = true
        stop()
      }
    },
    { rootMargin: "240px 0px" }
  )
  defineEmits<{ reset: []; recreate: [] }>()
</script>

<template>
  <section
    ref="section"
    :id="id"
    :aria-labelledby="'title-' + id"
    class="mb-5 scroll-mt-24 bg-white dark:bg-neutral-900 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-xs p-4 sm:p-6">
    <div class="flex flex-wrap gap-2 items-center justify-between">
      <h3 :id="'title-' + id" class="font-semibold text-xl tracking-tight">
        <RouterLink :to="{ hash: '#' + id }" class="group hover:text-emerald-700 dark:hover:text-emerald-300"
          >{{ title }}
          <span
            class="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 text-neutral-400"
            aria-hidden="true"
            >#</span
          >
        </RouterLink>
      </h3>
      <div v-if="ready" class="flex gap-1">
        <Button size="xs" variant="ghost" :color="changed ? 'theme' : 'neutral'" v-on="{ click: () => $emit('reset') }"
          >Сбросить</Button
        >
        <Button size="xs" variant="outline" v-on="{ click: () => $emit('recreate') }">Пересоздать</Button>
      </div>
    </div>
    <p class="mt-2 mb-5 text-sm leading-6 text-slate-600 dark:text-neutral-400">{{ description }}</p>
    <div v-if="!ready" class="h-96 lg:h-56" aria-hidden="true" />
    <div v-else class="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start gap-5 lg:gap-6">
      <div class="min-w-0" :class="id === 'custom' && 'lg:sticky lg:top-24'">
        <div class="rounded-xl border border-slate-200 dark:border-neutral-700">
          <div
            class="preview overflow-x-auto rounded-t-xl px-5 py-9 min-h-32 grid grid-cols-1 items-center bg-slate-50 dark:bg-neutral-950/60">
            <slot />
          </div>
          <div class="border-t border-slate-200 dark:border-neutral-700 py-3 px-4 text-xs font-mono">
            <slot name="result" />
          </div>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-1.5"><slot name="samples" /></div>
      </div>
      <div class="min-w-0 grid gap-3">
        <h4 class="text-sm font-semibold">Настройки</h4>
        <slot name="controls" />
      </div>
    </div>
  </section>
</template>

<style scoped>
  .preview:has([data-select-control], [data-calendar-control]) {
    overflow: visible;
  }
  .preview {
    background-image: radial-gradient(circle, rgb(100 116 139 / 18%) 1px, transparent 1px);
    background-size: 15px 15px;
  }
</style>
