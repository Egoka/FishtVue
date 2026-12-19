<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  const { t } = useI18n()
</script>

<template>
  <div class="flex flex-wrap gap-5 justify-center">
    <Badge point variant="primary">{{ t("label.primary") }}</Badge>
    <Badge point variant="secondary">{{ t("label.secondary") }}</Badge>
    <Badge point variant="outline">{{ t("label.outline") }}</Badge>
    <Badge point variant="neutral">{{ t("label.neutral") }}</Badge>
  </div>
</template>
