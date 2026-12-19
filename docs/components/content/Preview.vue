<script setup lang="ts">
  import { cn } from "#imports"
  import { useIntersectionObserver } from "@vueuse/core"
  const props = defineProps<{ class?: string; deferred?: boolean; id?: string }>()
  const frame = ref<HTMLElement>()
  const ready = ref(!props.deferred)
  // После первого показа сохраняем выбранные строки, фильтры и положение прокрутки.
  if (props.deferred) {
    const { stop } = useIntersectionObserver(
      frame,
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        ready.value = true
        stop()
      },
      { rootMargin: "400px 0px" }
    )
  }
</script>

<template>
  <ClientOnly fallback-tag="div" fallback="…">
    <div
      ref="frame"
      :id="props.id"
      data-preview
      :aria-busy="!ready"
      class="relative my-4 w-full min-w-0 rounded-sm border border-neutral-200 dark:border-neutral-700">
      <div
        data-preview-scroll
        :class="
          cn(
            'flex flex-col justify-center items-center overflow-auto w-full min-w-0 rounded-sm p-2 sm:p-8 gap-4 bg-neutral-100/70 dark:bg-neutral-900/70',
            props.class
          )
        ">
        <slot v-if="ready" />
        <div v-else class="h-80 w-full" aria-hidden="true"></div>
      </div>
    </div>
  </ClientOnly>
</template>

<style scoped>
  [data-preview-scroll].flex {
    align-items: safe center;
    justify-content: safe center;
  }
</style>
