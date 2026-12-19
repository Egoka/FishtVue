<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import AccordionScenario from "@playground/components/testing/AccordionScenario.vue"
  import { chapters } from "@playground/testing/accordion"
</script>

<template>
  <ScenarioPage title="Accordion" slug="accordion" :chapters="chapters" v-slot="{ scenario, eager }">
    <AccordionScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
