<script setup lang="ts">
  const content = ref<string>("<h1>Content</h1>")
</script>

<template>
  <TextEditor :dialogProps="{ size: 'lg', ariaLabel: 'Edit content' }" v-model="content"> </TextEditor>
</template>
