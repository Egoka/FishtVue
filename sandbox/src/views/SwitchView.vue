<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import SwitchScenario from "@/components/testing/SwitchScenario.vue"
  import { chapters } from "@/testing/switch"
</script>

<template>
  <ScenarioPage title="Switch" slug="switch" :chapters="chapters" v-slot="{ scenario, eager }">
    <SwitchScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
