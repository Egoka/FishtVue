<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import TextareaScenario from "@playground/components/testing/TextareaScenario.vue"
  import { chapters } from "@playground/testing/textarea"
</script>

<template>
  <ScenarioPage title="Textarea" slug="textarea" :chapters="chapters" v-slot="{ scenario, eager }">
    <TextareaScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
