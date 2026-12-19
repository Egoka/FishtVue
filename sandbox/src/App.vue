<script setup lang="ts">
  import { useDark } from "@vueuse/core"
  useDark()
</script>

<template>
  <RouterView />
</template>

<style>
  @media (max-width: 640px) {
    #playground-source {
      top: 20px;
      right: 6px;
      padding: 4px 6px;
      font-size: 10px;
    }
  }
</style>
