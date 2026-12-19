<script setup lang="ts">
  const date = ref()
</script>

<template>
  <Calendar :close-on-select="false" v-model="date"> </Calendar>
</template>
