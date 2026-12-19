<script setup lang="ts">
  const date = ref()
</script>

<template>
  <Calendar :fix-window-props="{ position: 'bottom-left', marginPx: 10 }" v-model="date"> </Calendar>
</template>
