<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import TableScenario from "@playground/components/testing/TableScenario.vue"
  import { chapters } from "@playground/testing/table"
</script>

<template>
  <ScenarioPage title="Table" slug="table" :chapters="chapters" v-slot="{ scenario, eager }">
    <TableScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
