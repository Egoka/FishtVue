<script setup lang="ts">
  import type { FormValues } from "fishtvue/form"
  import type { FormProps } from "#fishtvue/form"
  import { structureFields } from "~/components/demo/form/dataForExample"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const formValues = ref<FormValues>({ username: "", email: "", password: "" })
  const structure = ref<FormProps["structure"]>([{ fields: structureFields(["username", "email", "password"]) }])
  const dataSelect = ref(["on", "off"])
  const autocomplete = ref<FormProps["autocomplete"]>("off")
</script>

<template>
  <Select
    :model-value="autocomplete"
    @update:model-value="autocomplete = $event === 'on' || $event === 'off' ? $event : undefined"
    :label="t('label.autocomplete')"
    :help="t('help.autocomplete')"
    :options="dataSelect" />
  <Separator></Separator>
  <Form :autocomplete="autocomplete" :structure="structure" v-model:formFields="formValues" />
</template>
