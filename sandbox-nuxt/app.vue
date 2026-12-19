<script setup lang="ts">
  import { useRuntimeConfig } from "#app"
  import SourceLink from "../e2e/SourceLink.vue"
  const info = useRuntimeConfig().public.playground
  const classes = ref<string[]>([
    "dark:text-neutral-100 text-neutral-900",
    "bg-neutral-100 dark:bg-neutral-900",
    "selection:bg-theme-300 selection:text-theme-900 dark:selection:bg-theme-900 dark:selection:text-theme-200",
    "transition-colors"
  ])
</script>
<template>
  <Body :class="classes">
    <SourceLink :info="info" />
    <NuxtLoadingIndicator color="var(--color-theme-500)" />
    <NuxtRouteAnnouncer />
    <AppMain>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </AppMain>
  </Body>
</template>
