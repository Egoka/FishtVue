<script setup lang="ts">
  import type { FormValues } from "fishtvue/form"
  import type { FormProps } from "#fishtvue/form"
  import { dataSelectMode } from "~/components/demo/configOptions"
  import { structureFields } from "~/components/demo/form/dataForExample"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const formValues = ref<FormValues>({ username: "", email: "", password: "" })
  const structure = ref<FormProps["structure"]>([{ fields: structureFields(["username", "email", "password"]) }])
  const modeStyle = ref<FormProps["mode"]>()
</script>

<template>
  <Select
    :label="t('label.mode')"
    :help="t('help.mode')"
    :options="dataSelectMode"
    :model-value="modeStyle"
    @update:model-value="
      modeStyle = $event === 'filled' || $event === 'outlined' || $event === 'underlined' ? $event : undefined
    " />
  <Separator></Separator>
  <Form :mode="modeStyle" :structure="structure" v-model:formFields="formValues" />
</template>
