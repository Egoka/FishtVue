<script setup lang="ts">
  import { computed, ref, shallowRef } from "vue"
  import Textarea, { type TextareaExpose, type TextareaProps } from "fishtvue/textarea"
  import Button from "fishtvue/button"
  import Switch from "fishtvue/switch"
  import PropControls from "./PropControls.vue"
  import TestSection from "./TestSection.vue"
  import {
    choices,
    formatTextareaValue,
    groups,
    parseTextareaClasses,
    styles,
    type Scenario,
    type Value
  } from "@playground/testing/textarea"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const field = ref<TextareaExpose>()
  const settings = shallowRef<TextareaProps>({ ...props.scenario.initial })
  const revision = ref(0)
  const resetCount = ref(0)
  const slotsEnabled = ref(true)
  const lastChange = ref("—")
  const lastInvalidUpdate = ref("—")
  const focusState = ref("blur")
  const classError = ref("")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const showSlots = computed(() => props.scenario.id === "slots" && slotsEnabled.value)
  const valueLength = computed(() => String(settings.value.modelValue ?? "").length)

  function reset() {
    settings.value = { ...props.scenario.initial }
    slotsEnabled.value = true
    lastChange.value = "—"
    lastInvalidUpdate.value = "—"
    focusState.value = "blur"
    classError.value = ""
    resetCount.value++
    revision.value++
  }
  function updateModel(value: Value) {
    settings.value = { ...settings.value, modelValue: value }
  }
  function updateInvalid(value: boolean) {
    lastInvalidUpdate.value = String(value)
    settings.value = { ...settings.value, invalid: value }
  }
  function updateClasses(raw: string, update: (value: unknown) => void) {
    try {
      classError.value = ""
      update(parseTextareaClasses(raw))
    } catch (error) {
      classError.value = error instanceof Error ? error.message : "Проверьте JSON."
    }
  }
  function changeValue(value: Value) {
    settings.value = { ...settings.value, modelValue: value }
  }
  function focusField() {
    field.value?.inputRef?.focus()
  }
  function clearField() {
    field.value?.clear()
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :eager="eager"
    :title="scenario.title"
    :description="scenario.description"
    :changed="changed"
    @reset="reset"
    @recreate="revision++">
    <Textarea
      ref="field"
      :key="revision"
      v-bind="settings"
      v-on="{
        'update:modelValue': updateModel,
        'change:modelValue': (value: string) => (lastChange = JSON.stringify(value)),
        'update:invalid': updateInvalid,
        focus: () => (focusState = 'focus'),
        blur: () => (focusState = 'blur')
      }">
      <template v-if="showSlots" #before="{ invalid, focused }">
        <span class="px-2 text-xs" :class="invalid ? 'text-red-600' : 'text-neutral-500'">
          {{ focused ? "●" : "○" }}
        </span>
      </template>
      <template v-if="showSlots" #after="{ invalid, focused, clear }">
        <div class="flex items-center gap-2 px-2 text-xs" :class="invalid && 'text-red-600'">
          <span>{{ valueLength }} / {{ settings.maxLength ?? "∞" }}</span>
          <button type="button" class="underline" @click="clear()">Очистить</button>
          <span class="sr-only">{{ focused ? "Поле в фокусе" : "Поле без фокуса" }}</span>
        </div>
      </template>
    </Textarea>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
        <dt class="text-slate-500 dark:text-neutral-400">v-model</dt>
        <dd class="break-all">{{ formatTextareaValue(settings.modelValue) }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">Символы</dt>
        <dd>{{ valueLength }} / {{ settings.maxLength ?? "без лимита в настройках" }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">invalid</dt>
        <dd>{{ String(settings.invalid ?? false) }} · update:invalid {{ lastInvalidUpdate }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">change:modelValue</dt>
        <dd class="break-all">{{ lastChange }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">Фокус</dt>
        <dd>{{ focusState }}</dd>
      </dl>
    </template>
    <template #samples>
      <Button
        v-for="(value, index) in scenario.samples"
        :key="index"
        size="xs"
        variant="outline"
        v-on="{ click: () => changeValue(value) }">
        {{ formatTextareaValue(value) }}
      </Button>
      <Button size="xs" variant="outline" :disabled="settings.disabled" v-on="{ click: focusField }"> Фокус </Button>
      <Button size="xs" variant="outline" :disabled="settings.disabled" v-on="{ click: clearField }">
        Очистить через API
      </Button>
    </template>
    <template #controls>
      <div :key="resetCount" class="grid min-w-0 gap-3">
        <template v-if="scenario.id === 'custom'">
          <details
            v-for="(keys, title) in groups"
            :key="title"
            :open="title === 'Текст и ввод'"
            class="border-b border-neutral-200 pb-3 dark:border-neutral-700">
            <summary class="cursor-pointer text-sm font-medium">{{ title }}</summary>
            <div class="mt-4 grid gap-3">
              <PropControls
                v-model="settings"
                :keys="keys"
                :initial="scenario.initial"
                :extra-choices="choices"
                :extra-switches="['invalid', 'required', 'loading', 'disabled', 'clearable']"
                :limits="{ rows: [1, 20], maxLength: [0, 10000] }"
                :custom="['classes']">
                <template #custom="{ value, update, remove }">
                  <div class="grid gap-1">
                    <Textarea
                      label="classes · JSON"
                      :rows="4"
                      :model-value="JSON.stringify(value ?? {}, null, 2)"
                      :classes="{ control: 'font-mono text-xs' }"
                      v-on="{ 'update:modelValue': (raw: string) => updateClasses(raw, update) }" />
                    <button
                      type="button"
                      class="justify-self-start text-xs text-emerald-800 underline dark:text-emerald-300"
                      @click="update(styles)">
                      Пример классов
                    </button>
                    <p v-if="classError" role="alert" class="text-xs text-red-600">{{ classError }}</p>
                    <button
                      type="button"
                      class="justify-self-start text-xs text-neutral-500 underline"
                      @click="remove()">
                      Убрать prop
                    </button>
                  </div>
                </template>
              </PropControls>
            </div>
          </details>
        </template>
        <PropControls
          v-else
          v-model="settings"
          :keys="scenario.keys"
          :initial="scenario.initial"
          :extra-choices="choices"
          :extra-switches="['invalid', 'required', 'loading', 'disabled', 'clearable']"
          :limits="{ rows: [1, 20], maxLength: [0, 10000] }"
          :custom="['classes']">
          <template #custom="{ value, update, remove }">
            <div class="grid gap-1">
              <Textarea
                label="classes · JSON"
                :rows="4"
                :model-value="JSON.stringify(value ?? {}, null, 2)"
                :classes="{ control: 'font-mono text-xs' }"
                v-on="{ 'update:modelValue': (raw: string) => updateClasses(raw, update) }" />
              <button
                type="button"
                class="justify-self-start text-xs text-emerald-800 underline dark:text-emerald-300"
                @click="update(styles)">
                Пример классов
              </button>
              <p v-if="classError" role="alert" class="text-xs text-red-600">{{ classError }}</p>
              <button type="button" class="justify-self-start text-xs text-neutral-500 underline" @click="remove()">
                Убрать prop
              </button>
            </div>
          </template>
        </PropControls>
        <Switch
          v-if="scenario.id === 'slots'"
          v-model="slotsEnabled"
          label="Отображать слоты before и after"
          switching-type="switch"
          mode="none" />
      </div>
    </template>
  </TestSection>
</template>
