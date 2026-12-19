<script setup lang="ts">
  import type { DemoOption } from "~/components/demo/index.vue"
  import type { SelectProps } from "#fishtvue/select"
  import { colorsObj } from "~/components/demo/select/dataForExample"
  import { useI18n } from "vue-i18n"
  import { layoutConfigOptions } from "~/components/demo/configOptions"

  const { locale } = useI18n()
  const optionsValues = ref<SelectProps>({
    options: colorsObj[locale.value],
    keySelect: "name",
    valueSelect: "name"
  })
  const options = computed<DemoOption[]>(() =>
    layoutConfigOptions<SelectProps>(optionsValues.value, [
      "options",
      "keySelect",
      "valueSelect",
      "mode",
      "label",
      "labelMode",
      "autoFocus",
      "multiple",
      "maxVisible",
      "badgeCloseButton",
      "invalid",
      "messageInvalid",
      "required",
      "loading",
      "disabled",
      "clearable",
      "help",
      "width",
      "height",
      "emptyText",
      "searchable",
      "class"
    ])
  )
</script>

<template>
  <Demo v-model="optionsValues" title="Select" :options="options">
    <Select v-bind="optionsValues" />
  </Demo>
</template>
