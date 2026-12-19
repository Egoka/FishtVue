<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import VirtualScrollerScenario from "@/components/testing/VirtualScrollerScenario.vue"
  import { chapters } from "@/testing/virtualscroller"
</script>

<template>
  <ScenarioPage title="Virtual Scroller" slug="virtual-scroller" :chapters="chapters" v-slot="{ scenario, eager }">
    <VirtualScrollerScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
