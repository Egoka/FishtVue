<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import CalendarScenario from "@playground/components/testing/CalendarScenario.vue"
  import { chapters } from "@playground/testing/calendar"
</script>

<template>
  <ScenarioPage title="Calendar" slug="calendar" :chapters="chapters" v-slot="{ scenario, eager }">
    <CalendarScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
</template>
