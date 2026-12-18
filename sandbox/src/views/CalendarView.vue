<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import CalendarScenario from "@/components/testing/CalendarScenario.vue"
  import { chapters } from "@/testing/calendar"
</script>

<template>
  <ScenarioPage title="Calendar" slug="calendar" :chapters="chapters" v-slot="{ scenario, eager }">
    <CalendarScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
