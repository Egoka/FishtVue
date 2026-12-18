<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import SelectScenario from "@/components/testing/SelectScenario.vue"
  import { chapters } from "@/testing/select"
</script>

<template>
  <ScenarioPage title="Select" slug="select" :chapters="chapters" v-slot="{ scenario, eager }">
    <SelectScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
