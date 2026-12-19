<script setup lang="ts">
  const { t } = useI18n()
  const value = ref("")
</script>

<template>
  <Textarea :placeholder="t('placeholder.textHere')" v-model="value"> </Textarea>
</template>
