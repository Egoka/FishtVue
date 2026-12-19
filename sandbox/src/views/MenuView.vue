<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import MenuScenario from "@/components/testing/MenuScenario.vue"
  import { chapters } from "@/testing/menu"
</script>

<template>
  <ScenarioPage title="Menu" slug="menu" :chapters="chapters" v-slot="{ scenario, eager }">
    <MenuScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
