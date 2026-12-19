<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import MenuScenario from "@playground/components/testing/MenuScenario.vue"
  import { chapters } from "@playground/testing/menu"
</script>

<template>
  <ScenarioPage title="Menu" slug="menu" :chapters="chapters" v-slot="{ scenario, eager }">
    <MenuScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
