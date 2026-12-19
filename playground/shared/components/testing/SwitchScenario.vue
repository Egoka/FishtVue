<script setup lang="ts">
  import { computed, shallowRef } from "vue"
  import Switch, { type SwitchProps } from "fishtvue/switch"
  import Button from "fishtvue/button"
  import Select from "fishtvue/select"
  import Textarea from "fishtvue/textarea"
  import PropControls from "./PropControls.vue"
  import TestSection from "./TestSection.vue"
  import { groups, parseSwitchClasses, styles, type Scenario } from "@playground/testing/switch"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const revision = shallowRef(0)
  const resetCount = shallowRef(0)
  const settings = shallowRef<SwitchProps>({ ...props.scenario.initial })
  const lastChange = shallowRef<string>("—")
  const formResult = shallowRef("Форма ещё не отправлена")
  const classError = shallowRef("")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const modeChoices = ["none", "filled", "outlined", "underlined"]
  const typeChoices = ["switch", "checkbox"]

  function reset() {
    settings.value = { ...props.scenario.initial }
    lastChange.value = "—"
    formResult.value = "Форма ещё не отправлена"
    classError.value = ""
    revision.value++
    resetCount.value++
  }
  function updateModel(value: boolean) {
    settings.value = { ...settings.value, modelValue: value }
  }
  function rememberChange(value: boolean) {
    lastChange.value = String(value)
  }
  function updateClasses(raw: string, update: (value: unknown) => void) {
    try {
      const value = parseSwitchClasses(raw)
      classError.value = ""
      update(value)
    } catch (error) {
      classError.value = error instanceof Error ? error.message : "Проверьте JSON."
    }
  }
  function submitForm(event: Event) {
    const form = event.target as HTMLFormElement
    formResult.value = JSON.stringify(Object.fromEntries(new FormData(form).entries()))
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
    <form
      v-if="scenario.id === 'form-data'"
      :key="revision"
      class="grid justify-items-start gap-4"
      @submit.prevent="submitForm">
      <Switch v-bind="settings" v-on="{ 'update:modelValue': updateModel, 'change:modelValue': rememberChange }">
      </Switch>
      <Button type="submit" size="sm" variant="outline">Отправить форму</Button>
    </form>
    <Switch
      v-else
      :key="revision"
      v-bind="settings"
      v-on="{ 'update:modelValue': updateModel, 'change:modelValue': rememberChange }">
      <template v-if="scenario.id === 'label-slot'" #default>
        <span><strong>Пользовательская подпись</strong> <span class="text-emerald-700">· slot</span></span>
      </template>
      <template v-if="scenario.id === 'help-slot'" #help>
        <span class="font-semibold">Текст из help slot</span><br />
        <span>Перенос строки и форматирование</span>
      </template>
    </Switch>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
        <dt class="text-slate-500 dark:text-neutral-400">v-model</dt>
        <dd class="break-all">{{ String(settings.modelValue) }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">Режим</dt>
        <dd>
          {{ settings.switchingType ?? "checkbox" }} · роль
          {{ (settings.switchingType ?? "checkbox") === "checkbox" ? "checkbox" : "switch" }}
        </dd>
        <dt class="text-slate-500 dark:text-neutral-400">change:modelValue</dt>
        <dd>{{ lastChange }}</dd>
        <template v-if="scenario.id === 'form-data'">
          <dt class="text-slate-500 dark:text-neutral-400">FormData</dt>
          <dd class="break-all">{{ formResult }}</dd>
        </template>
      </dl>
    </template>
    <template #samples>
      <Button
        v-for="sample in scenario.samples"
        :key="sample.label"
        size="xs"
        variant="outline"
        v-on="{ click: () => (settings = { ...settings, modelValue: sample.value }) }">
        {{ sample.label }}
      </Button>
    </template>
    <template #controls>
      <div :key="resetCount" class="grid min-w-0 gap-3">
        <details
          v-for="(keys, title) in groups"
          v-if="scenario.id === 'custom'"
          :key="title"
          :open="title === 'Значение'"
          class="border-b border-neutral-200 pb-3 dark:border-neutral-700">
          <summary class="cursor-pointer text-sm font-medium">{{ title }}</summary>
          <div class="mt-4 grid gap-3">
            <PropControls
              v-model="settings"
              :keys="keys"
              :initial="scenario.initial"
              :extra-choices="{ mode: modeChoices, switchingType: typeChoices }"
              :extra-switches="['disabled', 'required']"
              :custom="['rounded', 'classes']">
              <template #custom="{ propKey, value, update, remove }">
                <Select
                  v-if="propKey === 'rounded'"
                  :label="propKey"
                  :options="[1, 2, 4, 6, 8, 10, 'full']"
                  :model-value="value as string | number"
                  :fix-window-props="{ strategy: 'fixed' }"
                  v-on="{ 'update:modelValue': (next: unknown) => update(next === 'full' ? next : Number(next)) }" />
                <div v-else class="grid gap-1">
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
                </div>
                <button type="button" class="justify-self-start text-xs text-neutral-500 underline" @click="remove()">
                  Убрать prop
                </button>
              </template>
            </PropControls>
          </div>
        </details>
        <PropControls
          v-if="scenario.id !== 'custom'"
          v-model="settings"
          :keys="scenario.keys"
          :initial="scenario.initial"
          :extra-choices="{ mode: modeChoices, switchingType: typeChoices }"
          :extra-switches="['disabled', 'required']"
          :custom="['rounded', 'classes']">
          <template #custom="{ propKey, value, update, remove }">
            <Select
              v-if="propKey === 'rounded'"
              :label="propKey"
              :options="[1, 2, 4, 6, 8, 10, 'full']"
              :model-value="value as string | number"
              :fix-window-props="{ strategy: 'fixed' }"
              v-on="{ 'update:modelValue': (next: unknown) => update(next === 'full' ? next : Number(next)) }" />
            <div v-else class="grid gap-1">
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
            </div>
            <button type="button" class="justify-self-start text-xs text-neutral-500 underline" @click="remove()">
              Убрать prop
            </button>
          </template>
        </PropControls>
      </div>
    </template>
  </TestSection>
</template>
