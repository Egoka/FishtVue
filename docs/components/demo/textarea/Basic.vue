<script setup lang="ts">
  const { t } = useI18n()
  const value = ref("")
</script>

<template>
  <Textarea :label="t('label.message')" v-model="value"></Textarea>
</template>
