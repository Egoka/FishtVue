<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { useClipboard } from "@vueuse/core"
  import type { Component } from "vue"
  import Calendar, { type CalendarBaseProps } from "fishtvue/calendar"
  import DatePicker, { type CalendarValue } from "fishtvue/date-picker"
  import TimePicker from "fishtvue/time-picker"

  const props = defineProps<{ picker: "Calendar" | "DatePicker" | "TimePicker" }>()
  const components: Record<typeof props.picker, Component> = { Calendar, DatePicker, TimePicker }
  const { locale } = useI18n()
  const ru = computed(() => locale.value === "ru")
  const field = props.picker === "Calendar"
  const clock = props.picker === "TimePicker"
  const model = ref<CalendarValue>(null)
  type Controls = Required<
    Pick<
      CalendarBaseProps,
      | "type"
      | "selection"
      | "locale"
      | "timezone"
      | "view"
      | "columns"
      | "maxSelected"
      | "isoWeekNumbers"
      | "hourCycle"
      | "precision"
      | "timeHeader"
      | "disabled"
      | "required"
      | "clearable"
      | "mode"
      | "labelMode"
      | "label"
      | "help"
      | "invalid"
      | "loading"
    >
  > & { weekends: boolean; interval: number; close: "auto" | "true" | "false" }
  const initial = (): Controls => ({
    type: clock ? "time" : "date",
    selection: "single",
    locale: locale.value,
    timezone: "UTC",
    view: "month",
    columns: 1,
    maxSelected: 3,
    isoWeekNumbers: false,
    weekends: false,
    hourCycle: "24",
    precision: "minute",
    interval: 15,
    timeHeader: true,
    disabled: false,
    required: false,
    clearable: true,
    mode: "outlined",
    labelMode: "offsetDynamic",
    label: ru.value ? "Встреча" : "Meeting",
    help: "",
    close: "auto",
    invalid: false,
    loading: false
  })
  const state = reactive(initial())
  const grid = computed(() => state.type !== "time")
  const timed = computed(() => state.type !== "date")
  const generation = ref(0)
  function reset() {
    Object.assign(state, initial())
    model.value = null
    generation.value++
  }
  watch(
    () => state.type,
    () => {
      if (timed.value && state.selection === "multiple") state.selection = "single"
    }
  )
  watch(
    () => [state.type, state.selection],
    () => {
      model.value = state.selection === "multiple" ? [] : null
    }
  )
  const choices = computed(() => ({
    ...(!clock && { type: field ? ["date", "datetime", "time"] : ["date", "datetime"] }),
    selection: timed.value ? ["single", "range"] : ["single", "range", "multiple"],
    locale: ["en", "ru"],
    timezone: ["UTC", "Europe/Moscow", "America/New_York", "Asia/Tokyo"],
    ...(grid.value && {
      view: ["month", "week", "day"],
      columns: [1, 2],
      ...(state.selection === "multiple" && { maxSelected: [2, 3, 5, 10] })
    }),
    ...(timed.value && {
      hourCycle: ["locale", "12", "24"],
      precision: ["hour", "minute", "second", "millisecond"],
      ...(state.precision !== "hour" && { interval: [1, 5, 10, 15, 30] })
    }),
    ...(field && {
      mode: ["outlined", "filled", "underlined"],
      labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"],
      close: ["auto", "true", "false"]
    })
  }))
  const choiceKeys = computed(() => Object.keys(choices.value) as (keyof typeof choices.value)[])
  const flags = computed(
    () =>
      [
        ...(grid.value ? (["isoWeekNumbers", "weekends"] as const) : []),
        ...(timed.value ? (["timeHeader"] as const) : []),
        ...(field ? (["clearable", "invalid", "loading"] as const) : []),
        "required",
        "disabled"
      ] as const
  )
  function caption(key: string) {
    if (key === "weekends") return ru.value ? "Исключить выходные" : "Disable weekends"
    if (key === "interval") return ru.value ? "Шаг минут" : "Minute step"
    return key === "close" ? "closeOnSelect" : key
  }

  // Пример и текст для копирования получают один и тот же набор props.
  const options = computed(() => {
    const s = state
    return {
      ...(!clock && { type: s.type }),
      selection: s.selection,
      locale: s.locale,
      timezone: s.timezone,
      ...(grid.value && {
        view: s.view,
        columns: s.columns,
        ...(s.isoWeekNumbers && { isoWeekNumbers: true }),
        ...(s.weekends && { disabledDates: { repeat: { weekdays: [6, 7] } } }),
        ...(s.selection === "multiple" && { maxSelected: s.maxSelected })
      }),
      ...(timed.value && {
        hourCycle: s.hourCycle,
        precision: s.precision,
        timeHeader: s.timeHeader,
        ...(s.precision !== "hour" && {
          timeRules: {
            minutes: { interval: s.interval },
            ...(s.precision === "millisecond" && { milliseconds: { interval: 100 } })
          }
        })
      }),
      ...(field && {
        label: s.label,
        mode: s.mode,
        labelMode: s.labelMode,
        ...(s.help && { help: s.help }),
        ...(s.clearable && { clearable: true }),
        ...(s.invalid && { invalid: true, messageInvalid: ru.value ? "Проверьте значение" : "Check the value" }),
        ...(s.loading && { loading: true }),
        ...(s.close !== "auto" && { closeOnSelect: s.close === "true" }),
        ...(s.type === "date" && s.selection === "range" && { format: "DD.MM.YYYY" })
      }),
      ...(s.required && { required: true }),
      ...(s.disabled && { disabled: true })
    } satisfies CalendarBaseProps
  })
  const code = computed(() => {
    const lines = Object.entries(options.value).map(([key, value]) => {
      const prop = key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())
      if (value === true) return prop
      if (typeof value !== "string") return ":" + prop + "='" + JSON.stringify(value) + "'"
      return prop + '="' + value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;") + '"'
    })
    return "<" + props.picker + ' v-model="value"\n  ' + lines.join("\n  ") + "\n/>"
  })
  const { copy, copied, isSupported } = useClipboard({ source: code, legacy: true })
</script>

<template>
  <div class="not-prose my-5 min-w-0 space-y-4 text-sm" :data-playground="picker">
    <div
      class="flex min-h-36 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 px-1 py-6 dark:border-neutral-700 dark:bg-neutral-900">
      <div :class="field ? 'w-full max-w-sm px-3' : 'flex w-full min-w-0 justify-center'">
        <ClientOnly>
          <component
            :is="components[picker]"
            :key="[generation, state.type, state.selection].join('-')"
            v-model="model"
            v-bind="options" />
        </ClientOnly>
      </div>
    </div>
    <output class="block break-all font-mono text-xs">v-model · {{ JSON.stringify(model) }}</output>
    <fieldset class="space-y-4">
      <legend class="font-semibold">{{ ru ? "Параметры" : "Options" }}</legend>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label v-for="key in choiceKeys" :key="key" class="grid min-w-0 gap-1">
          {{ caption(key) }}
          <select
            v-model="state[key]"
            :name="key"
            class="min-w-0 rounded-md border border-neutral-400 bg-transparent p-2 dark:bg-neutral-900">
            <option v-for="item in choices[key]" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <template v-if="field">
          <label v-for="key in ['label', 'help'] as const" :key="key" class="grid min-w-0 gap-1">
            {{ key }}
            <input
              v-model="state[key]"
              :name="key"
              class="min-w-0 rounded-md border border-neutral-400 bg-transparent p-2" />
          </label>
        </template>
      </div>
      <div class="flex flex-wrap gap-x-4 gap-y-2">
        <label v-for="key in flags" :key="key" class="flex items-center gap-2">
          <input v-model="state[key]" :name="key" type="checkbox" class="size-4" />{{ caption(key) }}
        </label>
      </div>
    </fieldset>
    <div class="flex flex-wrap justify-between gap-2">
      <button type="button" class="underline" data-reset @click="reset">{{ ru ? "Сбросить" : "Reset" }}</button>
      <button v-if="isSupported" type="button" class="underline" @click="copy(code)">
        {{ copied ? (ru ? "Скопировано" : "Copied") : ru ? "Скопировать код" : "Copy code" }}
      </button>
    </div>
    <pre
      class="overflow-x-auto rounded-lg bg-neutral-900 p-4 text-xs leading-5 text-neutral-100"><code>{{ code }}</code></pre>
  </div>
</template>
