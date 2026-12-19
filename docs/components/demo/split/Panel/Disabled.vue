<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
</script>
<template>
  <Split
    data-panel-demo
    class="relative rounded-lg border dark:border-gray-800"
    :classes="{ panel: 'h-28 flex justify-center items-center font-semibold text-sm text-center wrap-anywhere' }"
    :panels="[
      { name: 'resizable1' },
      { name: 'resizable2' },
      { name: 'static', size: 24, disabled: true }, // Disabled resizing
      { name: 'resizable3' },
      { name: 'resizable4' }
    ]">
    <template #static>
      <div class="min-w-0 p-1">{{ t("title.fixedShort") }}</div>
    </template>
    <template #resizable1>
      <div class="min-w-0 p-1">1</div>
    </template>
    <template #resizable2>
      <div class="min-w-0 p-1">2</div>
    </template>
    <template #resizable3>
      <div class="min-w-0 p-1">3</div>
    </template>
    <template #resizable4>
      <div class="min-w-0 p-1">4</div>
    </template>
  </Split>
  <p class="text-sm">{{ t("title.resizablePanel") }} · 1–4</p>
</template>
