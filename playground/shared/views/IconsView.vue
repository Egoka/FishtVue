<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import IconsScenario from "@playground/components/testing/IconsScenario.vue"
  import { chapters } from "@playground/testing/icons"
</script>

<template>
  <ScenarioPage title="Icons" slug="icons" :chapters="chapters" v-slot="{ scenario, eager }">
    <IconsScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
