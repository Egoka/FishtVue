<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import BadgeScenario from "@/components/testing/BadgeScenario.vue"
  import { chapters } from "@/testing/badge"
</script>

<template>
  <ScenarioPage title="Badge" slug="badge" :chapters="chapters" v-slot="{ scenario, eager }">
    <BadgeScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
