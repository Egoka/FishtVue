<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import FormScenario from "@playground/components/testing/FormScenario.vue"
  import { chapters } from "@playground/testing/form"
</script>

<template>
  <ScenarioPage title="Form" slug="form" :chapters="chapters" v-slot="{ scenario, eager }">
    <FormScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
