<script setup lang="ts">
  import type { DatePickerProps } from "fishtvue/calendar"
  import PropControls from "./PropControls.vue"
  import JsonControl from "./JsonControl.vue"
  import {
    parseDisabledDates,
    pickerChoices,
    pickerDefaults,
    pickerGroups,
    pickerSwitches,
    type PickerKey
  } from "@playground/testing/calendar"

  defineProps<{ initial?: Partial<DatePickerProps>; keys?: PickerKey[] }>()
  const model = defineModel<Partial<DatePickerProps>>({ required: true })
  const limits = { rows: [1, 4], columns: [1, 4], step: [1, 12] } satisfies Partial<Record<PickerKey, [number, number]>>
  const dateKeys: PickerKey[] = ["minDate", "maxDate", "disabledDates"]

  function parseDate(name: PickerKey, raw: string) {
    return name === "disabledDates" ? parseDisabledDates(raw) : parseDisabledDates("[" + raw + "]")[0]
  }
</script>

<template>
  <div class="grid gap-3">
    <div
      v-for="(fields, group) in keys ? { 'Параметры календаря': keys } : pickerGroups"
      :key="group"
      class="grid gap-3">
      <p v-if="!keys" class="text-xs font-medium text-slate-500 dark:text-neutral-400">{{ group }}</p>
      <PropControls
        v-model="model"
        :keys="fields"
        :initial="initial ?? {}"
        :extra-choices="pickerChoices"
        :extra-switches="pickerSwitches"
        :switch-defaults="pickerDefaults"
        :limits="limits"
        :custom="dateKeys">
        <template #custom="{ propKey: name, value, update, remove }">
          <JsonControl
            :name="name"
            :value="value"
            :parse="(raw) => parseDate(name, raw)"
            compact
            :examples="
              name === 'disabledDates'
                ? { '14 декабря': ['2026-12-14'] }
                : { 'Пример даты': name === 'minDate' ? '2026-12-10' : '2026-12-20' }
            "
            @change="update"
            @remove="remove" />
        </template>
      </PropControls>
    </div>
  </div>
</template>
