<script setup lang="ts">
  import type { DemoOption } from "~/components/demo/index.vue"
  import type { InputProps } from "#fishtvue/input"
  import { layoutConfigOptions } from "~/components/demo/configOptions"

  const optionsValues = ref<InputProps>({})
  const options = computed<DemoOption[]>(() =>
    layoutConfigOptions<InputProps>(optionsValues.value, [
      "type",
      "maskInput",
      "mode",
      "label",
      "labelMode",
      "placeholder",
      "autoFocus",
      "autocomplete",
      "invalid",
      "messageInvalid",
      "required",
      "loading",
      "disabled",
      "clearable",
      "help",
      "width",
      "height",
      "lengthInteger",
      "lengthDecimal",
      "class"
    ])
  )
</script>

<template>
  <Demo v-model="optionsValues" title="Input" :options="options">
    <Input v-bind="optionsValues" />
  </Demo>
</template>
