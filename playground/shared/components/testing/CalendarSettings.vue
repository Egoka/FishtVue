<script setup lang="ts">
  import { computed } from "vue"
  import type { CalendarProps, CalendarBaseProps } from "fishtvue/calendar"
  import PropControls from "./PropControls.vue"
  import JsonControl from "./JsonControl.vue"
  import {
    parseCalendarClasses,
    parseCalendarModel,
    styles,
    type Key,
    parseDisabledDates,
    pickerChoices,
    pickerSwitches
  } from "@playground/testing/calendar"

  defineProps<{ initial: CalendarProps; keys: Key[] }>()
  const model = defineModel<CalendarProps>({ required: true })
  type WindowProps = NonNullable<CalendarProps["fixWindowProps"]>
  const windowKeys: (keyof WindowProps)[] = ["position", "strategy", "marginPx", "translatePx"]
  const windowChoices = {
    position: ["bottom-left", "bottom-right", "top-left", "top-right", "left", "right"],
    strategy: ["fixed", "absolute"]
  }
  const windowLimits = { marginPx: [0, 40], translatePx: [-40, 40] } satisfies Partial<
    Record<keyof WindowProps, [number, number]>
  >
  const dateKeys: Key[] = ["minDate", "maxDate", "disabledDates"]
  const custom: Key[] = ["modelValue", "classes", "fixWindowProps", ...dateKeys]
  const limits = { rows: [1, 4], columns: [1, 4], step: [1, 12], maxSelected: [1, 31] } satisfies Partial<
    Record<Key, [number, number]>
  >
  const state = computed<CalendarBaseProps>({
    get: () => model.value,
    set: ({ selection, ...props }) => {
      // При переключении несовместимых режимов приоритет у только что изменённого prop.
      if (selection === "multiple") {
        if (props.type && props.type !== "date" && model.value.selection === "multiple") {
          model.value = { ...props, selection: "single" }
        } else {
          model.value = { ...props, selection, type: "date" }
        }
      } else {
        model.value = { ...props, selection }
      }
    }
  })
</script>

<template>
  <PropControls
    v-model="state"
    :extra-choices="pickerChoices"
    :extra-switches="pickerSwitches"
    :limits="limits"
    :switch-defaults="{ closeOnSelect: (model.type ?? 'date') === 'date' && model.selection !== 'multiple' }"
    :keys="keys"
    :initial="initial"
    :custom="custom">
    <template #custom="{ propKey: name, value, update, remove }">
      <JsonControl
        v-if="name === 'modelValue'"
        :name="name"
        :value="value"
        :parse="(raw) => parseCalendarModel(raw, model.selection)"
        compact
        @change="update"
        @remove="remove" />
      <JsonControl
        v-else-if="name === 'classes'"
        :name="name"
        :value="value"
        :parse="parseCalendarClasses"
        :examples="{ 'Пример классов': styles }"
        @change="update"
        @remove="remove" />
      <JsonControl
        v-else-if="dateKeys.includes(name)"
        :name="name"
        :value="value"
        :parse="(raw) => (name === 'disabledDates' ? parseDisabledDates(raw) : parseDisabledDates('[' + raw + ']')[0])"
        compact
        :examples="
          name === 'disabledDates'
            ? { '14 декабря': ['2026-12-14'] }
            : { 'Пример даты': name === 'minDate' ? '2026-12-10' : '2026-12-20' }
        "
        @change="update"
        @remove="remove" />
      <details
        v-else
        :key="name"
        :open="keys.length === 1"
        class="rounded-lg border border-slate-200 dark:border-neutral-700 p-3">
        <summary class="cursor-pointer font-mono text-sm">{{ name }}</summary>
        <div class="grid gap-3 pt-4">
          <PropControls
            :model-value="(value as WindowProps) ?? {}"
            :initial="initial.fixWindowProps ?? {}"
            :keys="windowKeys"
            :extra-choices="windowChoices"
            :limits="windowLimits"
            @update:model-value="update" />
        </div>
      </details>
    </template>
  </PropControls>
</template>
