<script setup lang="ts">
  import { ref, onMounted } from "vue"
  const { info } = defineProps<{ info: { source: string; version: string; otherPort: number } }>()
  const href = ref("")
  onMounted(() => {
    const url = new URL(location.href)
    url.port = String(info.otherPort)
    href.value = url.href
  })
</script>
<template>
  <a
    id="playground-source"
    :href="href"
    target="_blank"
    rel="noopener"
    title="Открыть другую версию"
    :class="info.source"
    >{{ info.source.toUpperCase() }} · {{ info.version }}</a
  >
</template>
<style scoped>
  a {
    position: fixed;
    top: 12px;
    right: 14px;
    padding: 6px 12px;
    border-radius: 20px;
    font: 600 12px/1.5 monospace;
    color: white;
    background: #126849;
    z-index: 9999;
    box-shadow: 0 2px 6px #0002;
  }
  .npm {
    background: #9e3628;
  }
</style>
