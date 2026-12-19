<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import AccordionScenario from "@/components/testing/AccordionScenario.vue"
  import { chapters } from "@/testing/accordion"
</script>

<template>
  <ScenarioPage title="Accordion" slug="accordion" :chapters="chapters" v-slot="{ scenario, eager }">
    <AccordionScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
