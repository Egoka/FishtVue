<script setup lang="ts">
  import { computed, onMounted, ref } from "vue"
  import Form from "fishtvue/form"
  import TestSection from "./TestSection.vue"
  import type { FormProps, FormStructure } from "fishtvue/form"
  import { parseFormStructure, parseFormValues, type Key, type Scenario } from "@playground/testing/form"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<FormProps>({ ...props.scenario.initial })
  const formValues = ref<Record<string, unknown>>({ ...props.scenario.values })
  const structureDraft = ref(JSON.stringify(props.scenario.initial.structure ?? [], null, 2))
  const valuesDraft = ref(JSON.stringify(props.scenario.values, null, 2))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const errors = ref<Record<string, string>>({})
  const updates = ref(0)
  const lastSubmit = ref<Record<string, unknown> | null>(null)
  const formRef = ref<{ formInvalidFields?: Record<string, boolean>; formElement?: HTMLFormElement }>()
  const invalidFields = computed(() =>
    Object.entries(formRef.value?.formInvalidFields ?? {})
      .filter(([, invalid]) => invalid)
      .map(([name]) => name)
  )
  // Сохраняем страницу при проверке nativeSubmit, action и method. Обработчик Form и validation продолжают работать.
  onMounted(() => formRef.value?.formElement?.addEventListener("submit", (event) => event.preventDefault(), true))

  function setText(key: Key, value: string) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setBoolean(key: Key, value: boolean) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setStructure(raw: string) {
    structureDraft.value = raw
    try {
      settings.value = { ...settings.value, structure: parseFormStructure(raw) }
      delete errors.value.structure
    } catch (error) {
      errors.value.structure = (error as Error).message
    }
  }
  function setValues(raw: string) {
    valuesDraft.value = raw
    try {
      formValues.value = parseFormValues(raw)
      settings.value = { ...settings.value, formFields: formValues.value }
      delete errors.value.formFields
    } catch (error) {
      errors.value.formFields = (error as Error).message
    }
  }
  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        throw new TypeError("Ожидается объект classes.")
      settings.value = { ...settings.value, classes: parsed as NonNullable<FormProps["classes"]> }
      delete errors.value.classes
    } catch (error) {
      errors.value.classes = (error as Error).message
    }
  }
  function updateValues(value: Record<string, unknown>) {
    formValues.value = { ...value }
    valuesDraft.value = JSON.stringify(value, null, 2)
    updates.value++
  }
  function setSample(value: Record<string, unknown>) {
    formValues.value = { ...value }
    valuesDraft.value = JSON.stringify(value, null, 2)
    settings.value = { ...settings.value, formFields: formValues.value }
  }
  function handleSubmit(value: Record<string, unknown>) {
    lastSubmit.value = { ...value }
  }
  function reset() {
    settings.value = { ...props.scenario.initial }
    formValues.value = { ...props.scenario.values }
    structureDraft.value = JSON.stringify(props.scenario.initial.structure ?? [], null, 2)
    valuesDraft.value = JSON.stringify(props.scenario.values, null, 2)
    classesDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    errors.value = {}
    updates.value = 0
    lastSubmit.value = null
  }
  function recreate() {
    reset()
  }
  function isSelectKey(key: Key): key is keyof typeof choices {
    return key in choices
  }
  const choices: Partial<Record<Key, string[]>> = {
    mode: ["outlined", "filled", "underlined", "none"],
    labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"],
    modeValidate: ["onSubmit", "onChange", "onInput"],
    autocomplete: ["on", "off"],
    method: ["get", "post", "dialog"]
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="
      JSON.stringify(settings) !== JSON.stringify(scenario.initial) ||
      JSON.stringify(formValues) !== JSON.stringify(scenario.values)
    "
    @reset="reset"
    @recreate="recreate">
    <Form
      ref="formRef"
      v-bind="settings"
      :structure="settings.structure as FormStructure[] | undefined"
      :form-fields="formValues"
      v-on="{ 'update:formFields': updateValues, submit: handleSubmit }" />
    <template #result>
      <div class="grid gap-2">
        <p>update:formFields · {{ updates }}</p>
        <p>Ошибки · {{ invalidFields.length ? invalidFields.join(", ") : "нет" }}</p>
        <p>submit · {{ lastSubmit ? "сработал" : "не отправлена" }}</p>
        <details>
          <summary class="cursor-pointer">formFields</summary>
          <pre class="mt-2 whitespace-pre-wrap break-all">{{ JSON.stringify(formValues, null, 2) }}</pre>
        </details>
        <details v-if="lastSubmit">
          <summary class="cursor-pointer">Последняя отправка</summary>
          <pre class="mt-2 whitespace-pre-wrap break-all">{{ JSON.stringify(lastSubmit, null, 2) }}</pre>
        </details>
      </div>
    </template>
    <template #samples>
      <button
        v-for="(sample, index) in scenario.samples"
        :key="index"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="setSample(sample)">
        Пример {{ index + 1 }}
      </button>
    </template>
    <template #controls>
      <div v-for="key in scenario.keys" :key="key" class="min-w-0">
        <label v-if="key === 'structure'" class="grid gap-1.5 text-xs font-medium">
          structure · JSON секций и полей
          <textarea
            :value="structureDraft"
            rows="7"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setStructure(($event.target as HTMLTextAreaElement).value)" />
          <span v-if="errors.structure" class="text-red-600">{{ errors.structure }}</span>
        </label>
        <label v-else-if="key === 'formFields'" class="grid gap-1.5 text-xs font-medium">
          formFields · внешняя модель JSON
          <textarea
            :value="valuesDraft"
            rows="5"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setValues(($event.target as HTMLTextAreaElement).value)" />
          <span v-if="errors.formFields" class="text-red-600">{{ errors.formFields }}</span>
        </label>
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium">
          classes · JSON карты классов
          <textarea
            :value="classesDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
          <span v-if="errors.classes" class="text-red-600">{{ errors.classes }}</span>
        </label>
        <label v-else-if="['disabled', 'nativeSubmit'].includes(key)" class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />
          {{ key }}
          <span v-if="key === 'nativeSubmit'" class="text-xs text-neutral-500"
            >Браузерная отправка перехватывается</span
          >
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium">
          {{ key }}
          <select
            v-if="isSelectKey(key)"
            :value="settings[key] ?? ''"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option value="">По умолчанию</option>
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
          <input
            v-else
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
    </template>
  </TestSection>
</template>
