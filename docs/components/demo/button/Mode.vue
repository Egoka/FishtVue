<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
</script>
<template>
  <div data-button-modes class="flex flex-wrap">
    <Button variant="primary" size="md" color="theme">{{ t("button.Primary") }}</Button>
    <Button variant="outline" size="md" color="neutral">{{ t("button.Outline") }}</Button>
    <Button variant="ghost" size="md" color="creative">{{ t("button.Ghost") }}</Button>
  </div>
</template>
