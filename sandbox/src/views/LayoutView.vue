<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import LayoutScenario from "@/components/testing/LayoutScenario.vue"
  import { chapters } from "@/testing/layout"
</script>

<template>
  <ScenarioPage title="Layout" slug="layout" :chapters="chapters" v-slot="{ scenario, eager }">
    <LayoutScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
