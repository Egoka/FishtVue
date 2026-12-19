<script setup lang="ts">
  import type { DemoOption } from "~/components/demo/index.vue"
  import type { CalendarProps } from "#fishtvue/calendar"
  import { layoutConfigOptions } from "~/components/demo/configOptions"

  const optionsValues = ref<CalendarProps>({})
  const options = computed<DemoOption[]>(() =>
    layoutConfigOptions<CalendarProps>(optionsValues.value, [
      "mode",
      "label",
      "labelMode",
      "autoFocus",
      "closeOnSelect",
      "invalid",
      "messageInvalid",
      "required",
      "loading",
      "disabled",
      "clearable",
      "help",
      "width",
      "height",
      "class"
    ])
  )
</script>

<template>
  <Demo v-model="optionsValues" title="Calendar" :options="options">
    <Calendar v-bind="optionsValues" />
  </Demo>
</template>
