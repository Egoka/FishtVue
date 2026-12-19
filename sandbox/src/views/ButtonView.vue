<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import ButtonScenario from "@/components/testing/ButtonScenario.vue"
  import { chapters } from "@/testing/button"
</script>

<template>
  <ScenarioPage title="Button" slug="button" :chapters="chapters" v-slot="{ scenario, eager }">
    <ButtonScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
