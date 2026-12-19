<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import SeparatorScenario from "@playground/components/testing/SeparatorScenario.vue"
  import { chapters } from "@playground/testing/separator"
</script>

<template>
  <ScenarioPage title="Separator" slug="separator" :chapters="chapters" v-slot="{ scenario, eager }">
    <SeparatorScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
