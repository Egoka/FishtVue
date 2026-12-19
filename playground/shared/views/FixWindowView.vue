<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import FixWindowScenario from "@playground/components/testing/FixWindowScenario.vue"
  import { chapters } from "@playground/testing/fixwindow"
</script>

<template>
  <ScenarioPage title="Fix Window" slug="fix-window" :chapters="chapters" v-slot="{ scenario, eager }">
    <FixWindowScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
  <div id="fixwindow-teleport-target" class="contents"></div>
</template>
