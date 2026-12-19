<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import SeparatorScenario from "@/components/testing/SeparatorScenario.vue"
  import { chapters } from "@/testing/separator"
</script>

<template>
  <ScenarioPage title="Separator" slug="separator" :chapters="chapters" v-slot="{ scenario, eager }">
    <SeparatorScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
