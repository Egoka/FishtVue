<script setup lang="ts">
  const content = ref<string>("<h1>Content</h1>")
</script>

<template>
  <TextEditor :editorProps="{ enable: true }" v-model="content"> </TextEditor>
</template>
