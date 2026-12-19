<script setup lang="ts">
  import { computed, ref, watch } from "vue"
  import InputLayout from "fishtvue/inputlayout"
  import type { InputLayoutExpose, InputLayoutProps } from "fishtvue/inputlayout"
  import TestSection from "./TestSection.vue"
  import { choices, parseClasses, parseDimension, type Key, type Scenario } from "@playground/testing/layout"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<InputLayoutProps>(cloneSettings(props.scenario.initial))
  const fieldValue = ref(String(props.scenario.initial.value ?? ""))
  const hasValueMode = ref<"auto" | "true" | "false">(
    props.scenario.initial.hasValue === undefined ? "auto" : props.scenario.initial.hasValue ? "true" : "false"
  )
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const offsetDraft = ref(String(props.scenario.initial.offsetTop ?? "0"))
  const offsetGetter = ref(typeof props.scenario.initial.offsetTop === "function")
  const withBefore = ref(props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments")
  const withAfter = ref(props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments")
  const withBody = ref(props.scenario.id === "custom")
  const richHelp = ref(props.scenario.id === "help-and-slots")
  const richError = ref(props.scenario.id === "help-and-slots")
  const eventCount = ref(0)
  const error = ref("")
  const layout = ref<InputLayoutExpose>()
  const boundHasValue = computed(() =>
    hasValueMode.value === "auto" ? fieldValue.value.length > 0 : hasValueMode.value === "true"
  )
  const boundSettings = computed<InputLayoutProps>(() => ({
    ...settings.value,
    value: fieldValue.value,
    hasValue: boundHasValue.value
  }))
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      fieldValue.value !== String(props.scenario.initial.value ?? "") ||
      hasValueMode.value !==
        (props.scenario.initial.hasValue === undefined ? "auto" : props.scenario.initial.hasValue ? "true" : "false") ||
      withBefore.value !== (props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments") ||
      withAfter.value !== (props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments") ||
      withBody.value !== (props.scenario.id === "custom") ||
      richHelp.value !== (props.scenario.id === "help-and-slots") ||
      richError.value !== (props.scenario.id === "help-and-slots")
  )

  function cloneSettings(value: InputLayoutProps): InputLayoutProps {
    return { ...value, classes: value.classes ? { ...value.classes } : undefined }
  }
  watch(fieldValue, (value) => {
    settings.value = { ...settings.value, value }
  })
  watch(
    () => settings.value.value,
    (value) => {
      const next = String(value ?? "")
      if (next !== fieldValue.value) fieldValue.value = next
    }
  )

  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
    if (key === "value") fieldValue.value = String(value ?? "")
    if (key === "hasValue") hasValueMode.value = value === undefined ? "auto" : value ? "true" : "false"
  }
  function setHasValueMode(value: string, key: Key) {
    hasValueMode.value = value === "true" || value === "false" ? value : "auto"
    update(key, hasValueMode.value === "auto" ? undefined : hasValueMode.value === "true")
  }
  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      update("classes", parseClasses(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте объект classes."
    }
  }
  function setOffset(raw: string) {
    offsetDraft.value = raw
    const parsed = parseDimension(raw)
    update("offsetTop", offsetGetter.value ? () => Number(parsed ?? 0) : parsed)
  }
  function setOffsetGetter(enabled: boolean) {
    offsetGetter.value = enabled
    setOffset(offsetDraft.value)
  }
  function chooseSample(sample: Partial<InputLayoutProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    fieldValue.value = String(settings.value.value ?? "")
    hasValueMode.value = settings.value.hasValue === undefined ? "auto" : settings.value.hasValue ? "true" : "false"
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    offsetGetter.value = typeof settings.value.offsetTop === "function"
    offsetDraft.value = String(typeof settings.value.offsetTop === "function" ? 0 : (settings.value.offsetTop ?? "0"))
    error.value = ""
  }
  function onClear() {
    eventCount.value++
    fieldValue.value = ""
    if (hasValueMode.value !== "auto") hasValueMode.value = "auto"
  }
  const listeners = { clear: onClear }
  function copyValue() {
    layout.value?.copy()
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    fieldValue.value = String(props.scenario.initial.value ?? "")
    hasValueMode.value =
      props.scenario.initial.hasValue === undefined ? "auto" : props.scenario.initial.hasValue ? "true" : "false"
    classesDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    offsetGetter.value = typeof props.scenario.initial.offsetTop === "function"
    offsetDraft.value = String(
      typeof props.scenario.initial.offsetTop === "function" ? 0 : (props.scenario.initial.offsetTop ?? "0")
    )
    withBefore.value = props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments"
    withAfter.value = props.scenario.id === "help-and-slots" || props.scenario.id === "adaptive-adornments"
    withBody.value = props.scenario.id === "custom"
    richHelp.value = props.scenario.id === "help-and-slots"
    richError.value = props.scenario.id === "help-and-slots"
    eventCount.value = 0
    error.value = ""
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="changed"
    @reset="reset">
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-3 text-xs">
        <label class="flex items-center gap-1.5"><input v-model="withBefore" type="checkbox" /> before slot</label>
        <label class="flex items-center gap-1.5"><input v-model="withAfter" type="checkbox" /> after slot</label>
        <label class="flex items-center gap-1.5"><input v-model="withBody" type="checkbox" /> body slot</label>
        <label class="flex items-center gap-1.5"><input v-model="richHelp" type="checkbox" /> rich help slot</label>
        <label class="flex items-center gap-1.5"
          ><input v-model="richError" type="checkbox" /> rich messageInvalid slot</label
        >
      </div>
      <InputLayout ref="layout" v-bind="boundSettings" v-on="listeners">
        <template #default="{ id, labelledby }">
          <input
            :id="id"
            v-model="fieldValue"
            :disabled="Boolean(settings.disabled)"
            :required="Boolean(settings.required)"
            :aria-labelledby="labelledby"
            :aria-invalid="settings.invalid ? 'true' : undefined"
            class="min-w-0 w-full bg-transparent p-2 outline-none" />
        </template>
        <template v-if="withBefore" #before
          ><span class="whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-xs dark:bg-neutral-800"
            >https://</span
          ></template
        >
        <template v-if="withAfter" #after
          ><span class="whitespace-nowrap text-xs text-neutral-500">@example.com</span></template
        >
        <template v-if="withBody" #body
          ><div class="mt-2 text-xs text-neutral-500">body slot · дополнительная область под контролом</div></template
        >
        <template v-if="richHelp" #help
          ><span><strong>Подсказка</strong> <span class="text-emerald-700">без v-html</span></span></template
        >
        <template v-if="richError" #messageInvalid
          ><span><strong>Ошибка:</strong> проверьте введённое значение.</span></template
        >
      </InputLayout>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs dark:border-neutral-700"
          @click="copyValue">
          Вызвать copy()
        </button>
        <span class="text-xs text-neutral-500">clear events: {{ eventCount }}</span>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">labelType</dt>
        <dd>{{ layout?.labelType ?? "—" }}</dd>
        <dt class="text-neutral-500">mode</dt>
        <dd>{{ layout?.mode ?? settings.mode ?? "outlined" }}</dd>
        <dt class="text-neutral-500">control id</dt>
        <dd class="break-all">{{ layout?.input?.querySelector("input")?.id ?? settings.id ?? "auto" }}</dd>
        <dt class="text-neutral-500">aria-labelledby</dt>
        <dd class="break-all">{{ layout?.input?.querySelector("input")?.getAttribute("aria-labelledby") ?? "—" }}</dd>
        <dt class="text-neutral-500">hasValue / disabled / invalid</dt>
        <dd>{{ boundHasValue }} / {{ layout?.isDisabled ?? false }} / {{ layout?.isInvalid ?? false }}</dd>
        <dt class="text-neutral-500">before / after width</dt>
        <dd>{{ layout?.beforeWidth ?? 0 }} / {{ layout?.afterWidth ?? 0 }} px</dd>
        <dt class="text-neutral-500">header offset</dt>
        <dd>{{ layout?.headerHeight ?? 0 }} px</dd>
        <dt class="text-neutral-500">copy</dt>
        <dd>{{ layout?.isCopy ? "скопировано" : "не вызван" }}</dd>
      </dl>
    </template>
    <template #samples>
      <button
        v-for="(sample, index) in scenario.samples"
        :key="index"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="chooseSample(sample)">
        Пример {{ index + 1 }}
      </button>
    </template>
    <template #controls>
      <label class="grid gap-1.5 text-xs font-medium"
        >Значение custom control
        <input
          v-model="fieldValue"
          type="text"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <label class="grid gap-1.5 text-xs font-medium"
        >Режим hasValue
        <select
          v-model="hasValueMode"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
          @change="update('hasValue', hasValueMode === 'auto' ? undefined : hasValueMode === 'true')">
          <option value="auto">Авто по control</option>
          <option value="true">Есть значение</option>
          <option value="false">Пустое состояние</option>
        </select>
      </label>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'mode'" class="grid gap-1.5 text-xs font-medium"
          >mode
          <select
            :value="settings.mode ?? 'outlined'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="choice in choices.mode" :key="choice" :value="choice">{{ choice }}</option>
          </select>
        </label>
        <label v-else-if="key === 'labelMode'" class="grid gap-1.5 text-xs font-medium"
          >labelMode
          <select
            :value="settings.labelMode ?? 'offsetDynamic'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="choice in choices.labelMode" :key="choice" :value="choice">{{ choice }}</option>
          </select>
        </label>
        <label v-else-if="key === 'hasValue'" class="grid gap-1.5 text-xs font-medium"
          >hasValue · управляется переключателем выше
          <select
            :value="hasValueMode"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setHasValueMode(($event.target as HTMLSelectElement).value, key)">
            <option value="auto">Авто</option>
            <option value="true">true</option>
            <option value="false">false</option>
          </select>
        </label>
        <label
          v-else-if="['invalid', 'required', 'loading', 'disabled', 'clearable'].includes(key)"
          class="flex items-center gap-2 text-sm"
          ><input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}</label
        >
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="6"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <template v-else-if="key === 'offsetTop'">
          <label class="grid gap-1.5 text-xs font-medium"
            >offsetTop · px или CSS-строка
            <input
              :value="offsetDraft"
              type="text"
              class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
              @input="setOffset(($event.target as HTMLInputElement).value)" />
          </label>
          <label class="flex items-center gap-2 text-xs"
            ><input v-model="offsetGetter" type="checkbox" @change="setOffsetGetter(offsetGetter)" />Передавать
            getter-функцию</label
          >
        </template>
        <label v-else-if="key === 'width' || key === 'height'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            :value="String(settings[key] ?? '')"
            type="text"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, parseDimension(($event.target as HTMLInputElement).value))" />
        </label>
        <label v-else-if="key === 'value'" class="grid gap-1.5 text-xs font-medium"
          >value синхронизирован с control выше</label
        >
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            :value="String(settings[key] ?? '')"
            type="text"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
      <p class="text-xs text-neutral-500">
        InputLayout передаёт `id` и `labelledby` в default slot, но оставляет value и v-model родительскому control.
      </p>
    </template>
  </TestSection>
</template>
