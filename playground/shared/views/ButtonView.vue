<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import ButtonScenario from "@playground/components/testing/ButtonScenario.vue"
  import { chapters } from "@playground/testing/button"
</script>

<template>
  <ScenarioPage title="Button" slug="button" :chapters="chapters" v-slot="{ scenario, eager }">
    <ButtonScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
