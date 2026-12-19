<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  const { t } = useI18n()
  const value = ref("")
</script>
<template>
  <Input
    data-validation-demo
    v-model="value"
    class="w-full max-w-sm"
    :classes="{ message: 'static whitespace-normal break-words' }"
    :message-invalid="t('message.required')"
    :invalid="!value" />
</template>
