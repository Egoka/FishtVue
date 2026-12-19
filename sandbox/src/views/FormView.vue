<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import FormScenario from "@/components/testing/FormScenario.vue"
  import { chapters } from "@/testing/form"
</script>

<template>
  <ScenarioPage title="Form" slug="form" :chapters="chapters" v-slot="{ scenario, eager }">
    <FormScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
