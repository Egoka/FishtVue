<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import AlertScenario from "@playground/components/testing/AlertScenario.vue"
  import { chapters } from "@playground/testing/alert"
</script>

<template>
  <ScenarioPage title="Alert" slug="alert" :chapters="chapters" v-slot="{ scenario, eager }">
    <AlertScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
