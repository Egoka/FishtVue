<script setup lang="ts">
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const date = ref()
</script>

<template>
  <Calendar selection="range" :placeholder="t('placeholder.selectDateRange')" v-model="date"> </Calendar>
</template>
