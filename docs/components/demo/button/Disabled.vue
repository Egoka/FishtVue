<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
</script>
<template>
  <div class="flex flex-wrap">
    <Button variant="primary" size="md" color="theme" disabled>{{ t("button.Disabled") }}</Button>
    <Button variant="primary" size="md" color="theme" icon="check" disabled>{{ t("button.DisabledIcon") }}</Button>
  </div>
</template>
