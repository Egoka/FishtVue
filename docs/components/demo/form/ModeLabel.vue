<script setup lang="ts">
  import type { FormValues } from "fishtvue/form"
  import type { FormProps } from "#fishtvue/form"
  import { dataSelectLabelMode } from "~/components/demo/configOptions"
  import { structureFields } from "~/components/demo/form/dataForExample"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const formValues = ref<FormValues>({ username: "", email: "", password: "" })
  const structure = ref<FormProps["structure"]>([{ fields: structureFields(["username", "email", "password"]) }])
  const modeLabel = ref<FormProps["labelMode"]>()
</script>

<template>
  <Select
    :label="t('label.mode')"
    :help="t('help.mode')"
    :options="dataSelectLabelMode"
    :model-value="modeLabel"
    @update:model-value="
      modeLabel =
        $event === 'offsetDynamic' ||
        $event === 'offsetStatic' ||
        $event === 'dynamic' ||
        $event === 'static' ||
        $event === 'vanishing' ||
        $event === 'none'
          ? $event
          : undefined
    " />
  <Separator></Separator>
  <Form :labelMode="modeLabel" :structure="structure" v-model:formFields="formValues" />
</template>
