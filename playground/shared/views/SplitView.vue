<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import SplitScenario from "@playground/components/testing/SplitScenario.vue"
  import { chapters } from "@playground/testing/split"
</script>

<template>
  <ScenarioPage title="Split" slug="split" :chapters="chapters" v-slot="{ scenario, eager }">
    <SplitScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
