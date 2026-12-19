<script setup lang="ts">
  import type { CalendarProps } from "fishtvue/calendar"
  import PropControls from "./PropControls.vue"
  import CalendarPickerControls from "./CalendarPickerControls.vue"
  import JsonControl from "./JsonControl.vue"
  import {
    parseCalendarClasses,
    parseCalendarModel,
    styles,
    type Key,
    type PickerKey
  } from "@playground/testing/calendar"

  defineProps<{ initial: CalendarProps; keys: Key[]; pickerKeys?: PickerKey[] }>()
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
  const custom: Key[] = ["modelValue", "classes", "datePickerProps", "fixWindowProps"]
</script>

<template>
  <PropControls v-model="model" :keys="keys" :initial="initial" :custom="custom">
    <template #custom="{ propKey: name, value, update, remove }">
      <JsonControl
        v-if="name === 'modelValue'"
        :name="name"
        :value="value"
        :parse="parseCalendarModel"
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
      <details
        v-else
        :key="name"
        :open="!!pickerKeys || keys.length === 1"
        class="rounded-lg border border-slate-200 dark:border-neutral-700 p-3">
        <summary class="cursor-pointer font-mono text-sm">{{ name }}</summary>
        <div class="grid gap-3 pt-4">
          <CalendarPickerControls
            v-if="name === 'datePickerProps'"
            :model-value="(value as CalendarProps['datePickerProps']) ?? {}"
            :initial="initial.datePickerProps"
            :keys="pickerKeys"
            @update:model-value="update" />
          <PropControls
            v-else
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
