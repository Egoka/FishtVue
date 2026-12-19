<script setup lang="ts">
  import ScenarioPage from "@/components/testing/ScenarioPage.vue"
  import FixWindowScenario from "@/components/testing/FixWindowScenario.vue"
  import { chapters } from "@/testing/fixwindow"
</script>

<template>
  <ScenarioPage title="Fix Window" slug="fix-window" :chapters="chapters" v-slot="{ scenario, eager }">
    <FixWindowScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
  <div id="fixwindow-teleport-target" class="contents"></div>
</template>
