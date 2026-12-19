<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { colors } from "~/components/demo/select/dataForExample"
  import type { SelectProps } from "#fishtvue/select"

  const { locale } = useI18n()
  const data = ref(colors[locale.value])
  const selectedItem = ref()
  const paramsFixWindow = ref<SelectProps["fixWindowProps"]>({
    position: "right",
    eventOpen: "hover",
    eventClose: "hover"
  })
</script>

<template>
  <Select :options="data" :fixWindowProps="paramsFixWindow" v-model="selectedItem" />
</template>
