<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  const { t } = useI18n()
</script>
<template>
  <Input :classes="{ control: 'text-theme-700 dark:text-theme-300' }" :label="t('label.text')">
    <template #before>
      <Icons type="bi:body-text" />
    </template>
  </Input>
</template>
