<script setup lang="ts">
  import ScenarioPage from "@playground/components/testing/ScenarioPage.vue"
  import DialogScenario from "@playground/components/testing/DialogScenario.vue"
  import { chapters } from "@playground/testing/dialog"
</script>

<template>
  <ScenarioPage title="Dialog" slug="dialog" :chapters="chapters" v-slot="{ scenario, eager }">
    <DialogScenario :scenario="scenario" :eager="eager" />
  </ScenarioPage>
  <div id="dialog-teleport-target" class="contents"></div>
</template>
