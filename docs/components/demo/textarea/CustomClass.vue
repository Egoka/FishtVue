<script setup lang="ts">
  const value = ref("")
</script>

<template>
  <Textarea :classes="{ control: 'custom-input-class' }" v-model="value"> </Textarea>
</template>

<style scoped>
  :deep(.custom-input-class) {
    --pattern-fg: color-mix(in oklab, var(--color-theme-500) 40%, transparent);
    background-size: 10px 10px;
    background-image: repeating-linear-gradient(
      315deg,
      var(--pattern-fg) 0,
      var(--pattern-fg) 1px,
      transparent 0,
      transparent 50%
    );
  }
</style>
