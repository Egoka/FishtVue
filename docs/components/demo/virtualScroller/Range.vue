<script setup lang="ts">
  import { ref } from "vue"
  import VirtualScroller, { type VirtualScrollerExpose } from "fishtvue/virtualscroller"

  const scroller = ref<VirtualScrollerExpose>()
  const items = Array.from({ length: 10_000 }, (_, i) => i + 1)
  const range = ref({ first: 0, last: 0 })
</script>

<template>
  <div class="w-full max-w-sm">
    <div class="mb-3 flex justify-between">
      <button type="button" class="underline" @click="scroller?.scrollToIndex(0)">↑ 1</button>
      <output>{{ range.first }} … {{ range.last }}</output>
      <button type="button" class="underline" @click="scroller?.scrollToIndex(4999)">↓ 5000</button>
    </div>
    <VirtualScroller
      ref="scroller"
      :items="items"
      :item-size="40"
      :scroll-height="240"
      :overscan="3"
      @scroll-index-change="range = $event">
      <template #item="{ item }">
        <div data-demo-row class="h-[40px] border-b px-3 leading-[40px]"># {{ item }}</div>
      </template>
    </VirtualScroller>
  </div>
</template>
