<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import InputScenario from "@playground/components/testing/InputScenario.vue"
  import { chapters } from "@playground/testing/input"
</script>

<template>
  <ScenarioPage title="Input" slug="input" :chapters="chapters" v-slot="{ scenario, eager }">
    <InputScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
