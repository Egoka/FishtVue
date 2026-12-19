<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const selectedItem = ref()
</script>

<template>
  <Select :options="[]" :emptyText="t('label.noFruitsAvailable')" v-model="selectedItem" />
</template>
