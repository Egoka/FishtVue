<script setup lang="ts">
  import type { FormValues } from "fishtvue/form"
  import type { FormProps } from "#fishtvue/form"
  import { structureFields } from "~/components/demo/form/dataForExample"

  const formValues = ref<FormValues>({ username: "", email: "", password: "" })
  const structure = ref<FormProps["structure"]>([
    { fields: [{ ...structureFields(["password"])[0], classes: { field: "sm:col-span-6" } }] }
  ])
</script>

<template>
  <Form modeValidate="onChange" :structure="structure" v-model:formFields="formValues" />
</template>
