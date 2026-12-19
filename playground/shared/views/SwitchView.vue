<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import SwitchScenario from "@playground/components/testing/SwitchScenario.vue"
  import { chapters } from "@playground/testing/switch"
</script>

<template>
  <ScenarioPage title="Switch" slug="switch" :chapters="chapters" v-slot="{ scenario, eager }">
    <SwitchScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
