<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import PaginationScenario from "@/components/testing/PaginationScenario.vue"
  import { chapters } from "@/testing/pagination"
</script>

<template>
  <ScenarioPage title="Pagination" slug="pagination" :chapters="chapters" v-slot="{ scenario, eager }">
    <PaginationScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
