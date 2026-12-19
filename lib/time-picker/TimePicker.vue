<script setup lang="ts">
  import { computed, inject, ref, onMounted, watch } from "vue"
  import { useCalendarText } from "../date-picker/composables/useCalendarText"
  import { ClockIcon } from "@heroicons/vue/24/outline"
  import Component from "fishtvue/component"
  import { FishtVueSymbol, getLocaleMetadata } from "fishtvue/config"
  import {
    mergeOptions,
    formatCalendarDate,
    validZone,
    hour12,
    instant,
    midnight,
    wallTime
  } from "fishtvue/utils/calendarHandler"
  import type { TimePickerProps, TimePickerEmits, TimePickerClassKey } from "./TimePicker"
  import TimePickerSelect from "./components/TimePickerSelect.vue"
  import { useTimeSelection } from "./composables/useTimeSelection"
  const picker = new Component<"TimePicker">()
  const config = inject(FishtVueSymbol, undefined)
  const props = withDefaults(defineProps<TimePickerProps>(), {
    disabled: undefined,
    required: undefined,
    timeHeader: undefined
  })
  const emit = defineEmits<TimePickerEmits>()
  const { cls, pick } = picker.resolveClasses<TimePickerClassKey>(props)
  const defaults = picker.getOptions()
  const options = computed(() => {
    const o = mergeOptions<TimePickerProps>(defaults, props)
    return {
      ...o,
      locale: getLocaleMetadata(o.locale ?? config?.getActiveLocale() ?? "en").dateLocale,
      timezone: validZone(o.timezone)
    }
  })
  const t = useCalendarText(() => options.value.locale)
  const { rows, invalid, range, change, clear, setTime, setNow, current, fallback } = useTimeSelection(
    options,
    (value) => emit("update:modelValue", value)
  )
  const componentTimePicker = ref<HTMLElement>()
  const twelve = computed(() => hour12(options.value))
  const buttonStyle = computed(() =>
    picker.setStyle([
      "inline-flex gap-0.5 items-center justify-center px-1.5 h-8 rounded-md text-sm font-medium bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 dark:hover:bg-surface-700 focus-visible:ring-2 focus-visible:ring-theme-500 disabled:opacity-50",
      pick("animation", "motion-safe:transition-colors motion-safe:duration-150")
    ])
  )
  const listStyle = picker.setStyle(
    "p-1 max-h-40 min-w-16 overflow-y-auto rounded-lg shadow-lg bg-white dark:bg-surface-900"
  )
  const optionStyle = "px-2 py-1 text-center text-sm cursor-pointer rounded-md"
  function display(n: number, unit: string) {
    const number = unit === "hours" && twelve.value ? n % 12 || 12 : n
    return String(number).padStart(unit === "milliseconds" ? 3 : 2, "0")
  }
  function focus() {
    componentTimePicker.value?.querySelector("button")?.focus()
  }
  function resetFallback() {
    const zone = options.value.timezone
    const now = new Date()
    fallback.value = instant(midnight(wallTime(now, zone)), zone) ?? now
  }
  onMounted(resetFallback)
  watch(() => options.value.timezone, resetFallback)
  defineExpose({ componentTimePicker, focus, clear, setTime, setNow })
</script>
<template>
  <div
    ref="componentTimePicker"
    data-time-picker
    :class="
      cls('root', 'flex flex-col gap-2 p-2 min-w-0 max-w-full text-surface-900 dark:text-surface-100 tabular-nums')
    ">
    <div
      v-for="(row, index) in rows"
      :key="index"
      :class="picker.setStyle('flex flex-wrap items-center justify-center gap-x-2 gap-y-1')">
      <div
        v-if="options.timeHeader !== false"
        data-time-picker-header
        :class="cls('header', 'flex items-center gap-1 text-xs text-surface-600 dark:text-surface-300')">
        <slot name="timeHeader" :date="row.date" :index="index">
          <ClockIcon aria-hidden="true" :class="picker.setStyle('size-4')" />
          <span>{{ range ? t(index ? "end" : "start") : t("time") }}</span>
          <time v-if="current || props.referenceDate" :datetime="row.date.toISOString()">{{
            formatCalendarDate(row.date, "DD MMM YYYY", options.locale, options.timezone)
          }}</time>
        </slot>
      </div>
      <div data-time-picker-control :class="cls('control', 'flex items-center gap-1')">
        <template v-for="segment in row.segments" :key="segment.unit">
          <span
            v-if="segment.unit !== 'hours'"
            data-time-picker-separator
            :class="cls('separator', 'text-surface-500')"
            >{{ segment.unit === "milliseconds" ? "." : ":" }}</span
          >
          <TimePickerSelect
            v-bind="{ ['data-time-picker-' + segment.unit]: '' }"
            :class="cls(segment.unit, 'relative')"
            :value="segment.value"
            :label="(range ? t(index ? 'end' : 'start') + ' ' : '') + t(segment.unit)"
            :values="
              twelve && segment.unit === 'hours'
                ? segment.values.filter((h) => h < 12 === row.parts.hours < 12)
                : segment.values
            "
            :disabled="!!options.disabled || props.referenceDate === null"
            :format="(n) => display(n, segment.unit)"
            :button-style="buttonStyle"
            :list-style="listStyle"
            :option-style="cls('option', optionStyle, 'text-surface-800 dark:text-surface-100')"
            :selected-style="cls('option', optionStyle, 'bg-theme-600 text-white')"
            @select="(n) => change(index, segment.unit, n)" />
        </template>
        <button
          v-if="twelve"
          type="button"
          data-time-picker-period
          :class="cls('period', buttonStyle)"
          :disabled="options.disabled || props.referenceDate === null || row.periodHour === undefined"
          @click="row.periodHour !== undefined && change(index, 'hours', row.periodHour)">
          {{ row.parts.hours < 12 ? "AM" : "PM" }}
        </button>
      </div>
    </div>
    <div
      v-if="invalid || props.referenceDate === null"
      role="alert"
      :class="picker.setStyle('text-xs text-red-600 dark:text-red-400')">
      {{ t(props.referenceDate === null ? "unavailable" : "invalidTime") }}
    </div>
    <slot name="footer" :value="current" :clear="clear" :now="setNow" />
  </div>
</template>
