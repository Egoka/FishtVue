<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
</script>
<template>
  <div class="flex flex-wrap">
    <Button variant="primary" size="md" color="theme" icon="check">{{ t("button.WithIcon") }}</Button>
    <Button variant="primary" size="md" color="theme" icon="check" iconPosition="start">{{
      t("button.IconLeft")
    }}</Button>
    <Button variant="primary" size="md" color="theme" icon="check" iconPosition="end">
      {{ t("button.IconRight") }}
    </Button>
  </div>
</template>
