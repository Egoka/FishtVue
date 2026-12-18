<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import InputScenario from "@/components/testing/InputScenario.vue"
  import { chapters } from "@/testing/input"
</script>

<template>
  <ScenarioPage title="Input" slug="input" :chapters="chapters" v-slot="{ scenario, eager }">
    <InputScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
