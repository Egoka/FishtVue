<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import BadgeScenario from "@playground/components/testing/BadgeScenario.vue"
  import { chapters } from "@playground/testing/badge"
</script>

<template>
  <ScenarioPage title="Badge" slug="badge" :chapters="chapters" v-slot="{ scenario, eager }">
    <BadgeScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
