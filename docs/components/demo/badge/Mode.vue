<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
</script>

<template>
  <div class="flex flex-wrap gap-5 justify-center">
    <Badge variant="primary">{{ t("label.primary") }}</Badge>
    <Badge variant="secondary">{{ t("label.secondary") }}</Badge>
    <Badge variant="outline">{{ t("label.outline") }}</Badge>
    <Badge variant="neutral">{{ t("label.neutral") }}</Badge>
  </div>
</template>
