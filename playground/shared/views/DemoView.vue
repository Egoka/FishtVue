<script setup lang="ts">
  import TestPage from "@playground/components/testing/TestPage.vue"
  import type { components } from "@playground/catalog"
  defineProps<{ item: (typeof components)[number] }>()
</script>

<template>
  <TestPage :title="item.name" :slug="item.slug">
    <h1 class="pt-10 text-4xl font-semibold tracking-tight">{{ item.name }}</h1>
    <h2 class="mt-8 mb-4 text-lg font-medium">Базовый пример</h2>
    <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
      <component :is="item.demo" />
    </div>
  </TestPage>
</template>
