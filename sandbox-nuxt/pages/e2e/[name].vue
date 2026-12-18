<script setup lang="ts">
  import { useRoute } from "#app"
  import ComponentCase from "../../../e2e/ComponentCase.vue"
  const route = useRoute()
</script>
<template>
  <ComponentCase :key="String(route.params.name)" :name="String(route.params.name)">
    <template #default="{ count, increment }">
      <Button :disabled="count > 0" @click="increment">Increment</Button>
    </template>
  </ComponentCase>
</template>
