import { computed, ref, watch, type ComputedRef } from "vue"
import {
  applyTime,
  instant,
  normalizeSelection,
  DAY,
  timeParts,
  timeRule,
  timeUnits,
  unitValues,
  wallTime
} from "fishtvue/utils/calendarHandler"
import { invalidTime, resolveTime } from "../../date-picker/utils/selectionTime"
import type { TimePickerProps } from "../TimePicker"
import type { CalendarRange, TimeUnit } from "../../date-picker/CalendarTypes"

export function useTimeSelection(
  options: ComputedRef<TimePickerProps>,
  emit: (value: Date | CalendarRange | null) => void
) {
  const current = ref<Date | CalendarRange | null>(null)
  const range = computed(() => options.value.selection === "range")
  const zone = computed(() => options.value.timezone)
  const units = computed(() =>
    timeUnits.slice(0, { hour: 1, minute: 2, second: 3, millisecond: 4 }[options.value.precision ?? "minute"])
  )
  function normalize(input: TimePickerProps["modelValue"]) {
    const parsed = normalizeSelection(input, range.value ? "range" : "single", zone.value)
    if (!parsed || Array.isArray(parsed)) return null
    return parsed
  }
  const rejected = ref(false)
  const invalid = computed(() => rejected.value || invalidTime(current.value, options.value))
  watch(
    [() => options.value.modelValue, range, zone, () => options.value.timeRules, () => options.value.precision],
    () => {
      current.value = normalize(options.value.modelValue)
      rejected.value = false
    },
    { immediate: true, deep: true }
  )
  const fallback = ref(new Date(0))
  const rows = computed(() => {
    const value = current.value
    const base = options.value.referenceDate ?? fallback.value
    const dates =
      value instanceof Date ? [value] : value ? [value.start, value.end] : range.value ? [base, base] : [base]
    return dates.map((initial, index) => {
      const date = value ? initial : (applyTime(initial, options.value, index) ?? initial)
      const wall = wallTime(date, zone.value)
      const parts = timeParts(wall)
      const delta = (timestamp: number) => +wallTime(new Date(timestamp), zone.value) - timestamp
      const transition = delta(+date - DAY) !== delta(+date + DAY)
      const segments = units.value.map((unit) => {
        let values = unitValues(unit, timeRule(options.value, index, unit, "time"), date)
        if (transition && (unit === "hours" || unit === "minutes")) {
          values = values.filter((n) => {
            const target = new Date(wall)
            if (unit === "hours") target.setUTCHours(n)
            else target.setUTCMinutes(n)
            return !!instant(target, zone.value, date)
          })
        }
        return { unit, value: parts[unit], values }
      })
      const opposite = (parts.hours + 12) % 24
      const hours = segments.find((segment) => segment.unit === "hours")?.values ?? []
      const otherPeriod = hours.filter((hour) => Math.floor(hour / 12) === Math.floor(opposite / 12))
      const periodHour = otherPeriod.length
        ? otherPeriod.reduce((a, b) => (Math.abs(a - opposite) <= Math.abs(b - opposite) ? a : b))
        : undefined
      return { date, parts, segments, periodHour }
    })
  })
  function setTime(input: TimePickerProps["modelValue"]) {
    if (options.value.disabled) return
    const value = resolveTime(normalize(input), options.value)
    rejected.value = !value
    if (!value || Array.isArray(value)) return
    current.value = value
    emit(value)
  }
  function change(index: number, unit: TimeUnit, n: number) {
    const row = rows.value[index]
    if (!row) return
    const fields = { ...row.parts, [unit]: n }
    const wall = wallTime(row.date, zone.value)
    wall.setUTCHours(fields.hours, fields.minutes, fields.seconds, fields.milliseconds)
    const next = instant(wall, zone.value, row.date)
    if (!next) return
    if (!range.value) return setTime(next)
    const other = rows.value[1 - index]?.date
    if (!other) return
    setTime(
      index ? { start: other > next ? next : other, end: next } : { start: next, end: other < next ? next : other }
    )
  }
  function clear() {
    if (options.value.disabled || options.value.required || !current.value) return
    current.value = null
    rejected.value = false
    emit(null)
  }
  function setNow() {
    const now = new Date()
    setTime(range.value ? { start: now, end: now } : now)
  }
  return { rows, invalid, range, change, setTime, clear, setNow, current, fallback }
}
