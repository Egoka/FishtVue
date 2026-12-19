<script setup lang="ts">
  import type { FormValues } from "fishtvue/form"
  import type { FormProps } from "#fishtvue/form"
  import { structureFields } from "~/components/demo/form/dataForExample"

  const formValues = ref<FormValues>({
    username: "",
    email: "",
    password: ""
  })
  const fields = ref(structureFields(["username", "email", "password"]))
  const structure = computed<FormProps["structure"]>(() => [
    {
      fields: [
        {
          ...fields.value[0],
          classes: { field: "structure-class " + (fields.value[0].classes?.field ?? "") }
        },
        {
          ...fields.value[1],
          classes: { field: "structure-class " + (fields.value[1].classes?.field ?? "") }
        },
        {
          ...fields.value[2],
          classes: { field: "structure-class " + (fields.value[2].classes?.field ?? "") }
        }
      ]
    }
  ])
</script>

<template>
  <Form :structure="structure" v-model:formFields="formValues" />
</template>

<style scoped>
  :deep(.structure-class) {
    padding: 10px;
    --pattern-fg: color-mix(in oklab, var(--color-theme-500) 40%, transparent);
    background-size: 10px 10px;
    background-image: repeating-linear-gradient(
      315deg,
      var(--pattern-fg) 0,
      var(--pattern-fg) 1px,
      transparent 0,
      transparent 50%
    );
  }
</style>
