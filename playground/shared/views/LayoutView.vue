<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import LayoutScenario from "@playground/components/testing/LayoutScenario.vue"
  import { chapters } from "@playground/testing/layout"
</script>

<template>
  <ScenarioPage title="Layout" slug="layout" :chapters="chapters" v-slot="{ scenario, eager }">
    <LayoutScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
