<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import SelectScenario from "@playground/components/testing/SelectScenario.vue"
  import { chapters } from "@playground/testing/select"
</script>

<template>
  <ScenarioPage title="Select" slug="select" :chapters="chapters" v-slot="{ scenario, eager }">
    <SelectScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
