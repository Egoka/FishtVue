<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import IconsScenario from "@/components/testing/IconsScenario.vue"
  import { chapters } from "@/testing/icons"
</script>

<template>
  <ScenarioPage title="Icons" slug="icons" :chapters="chapters" v-slot="{ scenario, eager }">
    <IconsScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
