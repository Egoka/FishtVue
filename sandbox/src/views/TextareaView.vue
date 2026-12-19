<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import TextareaScenario from "@/components/testing/TextareaScenario.vue"
  import { chapters } from "@/testing/textarea"
</script>

<template>
  <ScenarioPage title="Textarea" slug="textarea" :chapters="chapters" v-slot="{ scenario, eager }">
    <TextareaScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
