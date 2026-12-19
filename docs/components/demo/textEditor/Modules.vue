<script setup lang="ts">
  class FocusMarker {
    constructor(editor: { root: HTMLElement }) {
      editor.root.classList.add("focus-visible:outline")
    }
  }
  const content = ref<string>("<h1>Content</h1>")
</script>

<template>
  <TextEditor :editorProps="{ modules: { name: 'focusMarker', module: FocusMarker } }" v-model="content"> </TextEditor>
</template>
