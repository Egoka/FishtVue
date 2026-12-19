<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import SplitScenario from "@/components/testing/SplitScenario.vue"
  import { chapters } from "@/testing/split"
</script>

<template>
  <ScenarioPage title="Split" slug="split" :chapters="chapters" v-slot="{ scenario, eager }">
    <SplitScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
