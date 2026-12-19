<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import AlertScenario from "@/components/testing/AlertScenario.vue"
  import { chapters } from "@/testing/alert"
</script>

<template>
  <ScenarioPage title="Alert" slug="alert" :chapters="chapters" v-slot="{ scenario, eager }">
    <AlertScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
