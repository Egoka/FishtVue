<script setup lang="ts">
  import { computed } from "vue"
  import { components } from "../catalog"
  import { componentPages } from "../pages"
  import DemoView from "../views/DemoView.vue"

  const props = defineProps<{ slug: string }>()
  const item = computed(() => components.find((component) => component.slug === props.slug))
  const page = computed(() => componentPages[props.slug])
</script>

<template>
  <component v-if="page" :is="page" />
  <DemoView v-else-if="item" :item="item" />
  <main v-else class="mx-auto max-w-3xl p-8">
    <h1 class="text-2xl font-semibold">Компонент не найден</h1>
    <p class="mt-2 text-neutral-600 dark:text-neutral-400">Проверьте адрес страницы и вернитесь в каталог.</p>
    <RouterLink to="/" class="mt-4 inline-block text-emerald-700 underline dark:text-emerald-300"
      >К каталогу</RouterLink
    >
  </main>
</template>
