<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import VirtualScrollerScenario from "@playground/components/testing/VirtualScrollerScenario.vue"
  import { chapters } from "@playground/testing/virtualscroller"
</script>

<template>
  <ScenarioPage title="Virtual Scroller" slug="virtual-scroller" :chapters="chapters" v-slot="{ scenario, eager }">
    <VirtualScrollerScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
