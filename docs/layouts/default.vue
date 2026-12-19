<script setup lang="ts">
  import { useRuntimeConfig } from "#imports"
  import { SpeedInsights } from "@vercel/speed-insights/nuxt"
  import { Analytics } from "@vercel/analytics/nuxt"
  const { vercelAnalytics } = useRuntimeConfig().public
</script>
<template>
  <AppHeader />
  <div class="max-w-[1440px] w-full h-full grow">
    <div class="w-full">
      <DocBackground />
      <main>
        <slot />
      </main>
    </div>
  </div>
  <template v-if="vercelAnalytics">
    <SpeedInsights />
    <Analytics />
  </template>
  <AppFooter />
</template>
