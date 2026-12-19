<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import PaginationScenario from "@playground/components/testing/PaginationScenario.vue"
  import { chapters } from "@playground/testing/pagination"
</script>

<template>
  <ScenarioPage title="Pagination" slug="pagination" :chapters="chapters" v-slot="{ scenario, eager }">
    <PaginationScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
