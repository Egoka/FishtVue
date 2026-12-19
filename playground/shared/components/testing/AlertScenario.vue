<script setup lang="ts">
  import { computed, ref } from "vue"
  import Alert, { openAlert } from "fishtvue/alert"
  import type { AlertExpose, AlertProps } from "fishtvue/alert"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseClasses, parseStyle, type Key, type Scenario } from "@playground/testing/alert"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<AlertProps>(cloneSettings(props.scenario.initial))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const styleDraft = ref(JSON.stringify(props.scenario.initial.style ?? {}, null, 2))
  const error = ref("")
  const useDefaultSlot = ref(true)
  const useSubtitleSlot = ref(false)
  const rtl = ref(false)
  const eventCount = ref(0)
  const lastEvent = ref("—")
  const toastCount = ref(0)
  const alert = ref<AlertExpose>()
  const generation = ref(0)
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const statusRole = computed(() =>
    settings.value.type === "warning" || settings.value.type === "error" ? "alert" : "status"
  )
  const livePoliteness = computed(() => (statusRole.value === "alert" ? "assertive" : "polite"))

  function cloneSettings(value: AlertProps): AlertProps {
    return JSON.parse(JSON.stringify(value)) as AlertProps
  }
  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setText(key: Key, value: string) {
    update(key, key === "displayTime" ? (value === "" ? undefined : Number(value)) : value)
  }
  function setJson(key: "classes" | "style", raw: string) {
    if (key === "classes") classesDraft.value = raw
    else styleDraft.value = raw
    try {
      update(key, key === "classes" ? parseClasses(raw) : parseStyle(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте JSON."
    }
  }
  function chooseSample(sample: Partial<AlertProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    syncDrafts()
    error.value = ""
  }
  function syncDrafts() {
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    styleDraft.value = JSON.stringify(settings.value.style ?? {}, null, 2)
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    syncDrafts()
    useDefaultSlot.value = true
    useSubtitleSlot.value = false
    rtl.value = false
    eventCount.value = toastCount.value = 0
    lastEvent.value = "—"
    error.value = ""
    generation.value++
  }
  function recreate() {
    generation.value++
  }
  function onUpdate(value: boolean) {
    settings.value = { ...settings.value, modelValue: value }
    eventCount.value++
    lastEvent.value = `update:modelValue · ${value}`
  }
  const eventHandlers = { "update:modelValue": onUpdate }
  function showToast() {
    const teleport =
      settings.value.teleport === "#alert-teleport-target"
        ? `#alert-target-${props.scenario.id}`
        : settings.value.teleport
    openAlert({ ...settings.value, modelValue: true, teleport })
    toastCount.value++
  }
  function toggleVisibility() {
    settings.value = { ...settings.value, modelValue: !settings.value.modelValue }
    if (!settings.value.modelValue) onUpdate(false)
  }
  function closeByMethod() {
    alert.value?.close()
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="changed"
    @reset="reset"
    @recreate="recreate">
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        <label class="flex items-center gap-1.5"><input v-model="useDefaultSlot" type="checkbox" /> default slot</label>
        <label class="flex items-center gap-1.5"
          ><input v-model="useSubtitleSlot" type="checkbox" /> subtitle slot</label
        >
        <label v-if="scenario.id === 'rtl' || scenario.id === 'custom'" class="flex items-center gap-1.5"
          ><input v-model="rtl" type="checkbox" /> dir=rtl</label
        >
      </div>
      <div
        :dir="rtl ? 'rtl' : 'ltr'"
        class="min-h-28 rounded-lg border border-slate-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-950">
        <Alert :key="generation" ref="alert" v-bind="settings" v-on="eventHandlers">
          <template v-if="useDefaultSlot"
            >Подробности отображаются в default slot.
            <button type="button" class="underline" @click="closeByMethod">close()</button></template
          >
          <template v-if="useSubtitleSlot" #subtitle
            ><span class="font-semibold">Scoped subtitle slot</span><br />Этот текст заменяет prop subtitle без
            v-html.</template
          >
        </Alert>
        <div
          :id="`alert-target-${scenario.id}`"
          class="mt-3 min-h-8 rounded border border-dashed border-slate-300 p-2 text-[10px] text-slate-500 dark:border-neutral-700">
          Teleport target · {{ scenario.id }}
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="toggleVisibility">
          {{ settings.modelValue ? "Скрыть alert" : "Показать alert" }}
        </button>
        <button
          type="button"
          class="rounded-lg border border-emerald-700 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
          @click="showToast">
          Открыть toast через openAlert
        </button>
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="closeByMethod">
          close()
        </button>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Модель</dt>
        <dd>{{ String(settings.modelValue) }} · {{ alert?.isVisible ? "видим" : "скрыт" }}</dd>
        <dt class="text-neutral-500">Доступность</dt>
        <dd>role="{{ statusRole }}" · aria-live="{{ livePoliteness }}" · aria-atomic="true"</dd>
        <dt class="text-neutral-500">Таймер</dt>
        <dd>{{ Number(settings.displayTime ?? 0) > 0 ? `${settings.displayTime} ms` : "отключён" }}</dd>
        <dt class="text-neutral-500">Событие</dt>
        <dd>{{ eventCount }} · {{ lastEvent }}</dd>
        <dt class="text-neutral-500">Programmatic toast</dt>
        <dd>{{ toastCount }} · teleport {{ String(settings.teleport ?? "body") }}</dd>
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
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'classes' || key === 'style'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }} · JSON
          <textarea
            :value="key === 'classes' ? classesDraft : styleDraft"
            rows="5"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setJson(key, ($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label
          v-else-if="key === 'modelValue' || key === 'animated' || key === 'closeButton'"
          class="flex items-center gap-2 text-sm"
          ><input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}</label
        >
        <label v-else-if="key in choices" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="
              setText(
                key,
                choices[key as keyof typeof choices][($event.target as HTMLSelectElement).selectedIndex] as string
              )
            ">
            <option
              v-for="option in choices[key as keyof typeof choices]"
              :key="String(option)"
              :value="String(option)">
              {{ String(option) }}
            </option>
          </select>
        </label>
        <label v-else-if="key === 'subtitle'" class="grid gap-1.5 text-xs font-medium"
          >subtitle
          <textarea
            :value="String(settings.subtitle ?? '')"
            rows="3"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            :type="key === 'displayTime' ? 'number' : 'text'"
            :min="key === 'displayTime' ? 0 : undefined"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
      <p class="text-xs text-neutral-500">
        Toast использует props текущего сценария. Для auto-dismiss укажите displayTime не меньше 100 мс. Teleport prop
        применяется к openAlert.
      </p>
    </template>
  </TestSection>
</template>
