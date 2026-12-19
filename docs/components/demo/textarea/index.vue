<script setup lang="ts">
  import type { DemoOption } from "~/components/demo/index.vue"
  import type { TextareaProps } from "#fishtvue/textarea"
  import { layoutConfigOptions } from "~/components/demo/configOptions"

  const optionsValues = ref<TextareaProps>({})
  const options = computed<DemoOption[]>(() =>
    layoutConfigOptions<TextareaProps>(optionsValues.value, [
      "mode",
      "label",
      "labelMode",
      "placeholder",
      "autocomplete",
      "wrap",
      "rows",
      "maxLength",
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
  <Demo v-model="optionsValues" title="Textarea" :options="options">
    <Textarea v-bind="optionsValues" />
  </Demo>
</template>
