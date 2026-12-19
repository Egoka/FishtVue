<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import TableScenario from "@/components/testing/TableScenario.vue"
  import { chapters } from "@/testing/table"
</script>

<template>
  <ScenarioPage title="Table" slug="table" :chapters="chapters" v-slot="{ scenario, eager }">
    <TableScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
