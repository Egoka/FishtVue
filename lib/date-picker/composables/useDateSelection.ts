import { computed, onMounted, ref, watch, type ComputedRef } from "vue"
import { DAY, instant, midnight, normalizeSelection, ordered, wallTime, dateList } from "fishtvue/utils/calendarHandler"
import type {
  CalendarInputValue,
  CalendarRange,
  CalendarValue,
  CalendarSelection,
  CalendarType,
  CalendarGridOptions
} from "../CalendarTypes"
import { invalidTime, resolveTime } from "../utils/selectionTime"
import { boundary, constraints } from "../utils/datePattern"

export function useDateSelection(
  options: ComputedRef<CalendarGridOptions & { type?: CalendarType; modelValue?: CalendarInputValue; format?: string }>,
  commit: (value: CalendarValue) => void,
  previewChanged?: (value: CalendarRange | null) => void
) {
  const selection = computed<CalendarSelection>(() => options.value.selection ?? "single")
  const zone = computed(() => options.value.timezone)
  const value = ref<CalendarValue>(null)
  const anchor = ref<Date>()
  const preview = ref<CalendarRange | null>(null)
  const blocked = computed(() => constraints(options.value))
  const dates = computed(() => dateList(value.value))
  const wall = (d: Date) => midnight(wallTime(d, zone.value))
  const walls = computed(() => dates.value.map(wall))
  const rejected = ref(false)
  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })
  function cancel() {
    rejected.value = false
    anchor.value = undefined
    if (preview.value) previewChanged?.(null)
    preview.value = null
  }
  const invalid = computed(() => invalidTime(value.value, options.value, options.value.type ?? "date"))
  // Пустой редактор времени должен опираться на день, который родитель сможет принять.
  const referenceDate = computed(() => {
    const o = options.value
    if (!mounted.value || !["time", "datetime"].includes(o.type ?? "") || o.disabled) return
    const [start, end] = walls.value
    if (start) return blocked.value(start, end) ? null : undefined
    const min = boundary(o.minDate, zone.value),
      max = boundary(o.maxDate, zone.value)
    const today = wall(new Date())
    const base = min && today < min ? min : max && today > max ? max : today
    // Ограничиваем поиск для предикатов, запрещающих весь календарь.
    for (let i = 0; i <= 366; i++) {
      for (const offset of i ? [i, -i] : [0]) {
        const day = new Date(+base + offset * DAY)
        if (blocked.value(day)) continue
        const result = instant(day, zone.value)
        if (result) return result
      }
    }
    return null
  })
  function parse(input?: CalendarInputValue) {
    const o = options.value
    return normalizeSelection(
      input,
      selection.value,
      zone.value,
      [...(o.formats?.input ?? []), o.format, o.formats?.[o.type ?? "date"]].filter((mask): mask is string => !!mask),
      o.locale
    )
  }
  watch(
    [
      () => options.value.modelValue,
      selection,
      zone,
      () => options.value.type,
      () => options.value.timeRules,
      () => options.value.precision,
      () => options.value.formats?.input,
      () => options.value.format,
      () => options.value.formats?.[options.value.type ?? "date"],
      () => options.value.locale
    ],
    () => {
      value.value = parse(options.value.modelValue)
      cancel()
    },
    { immediate: true, deep: true }
  )
  function clear() {
    if (options.value.disabled || options.value.required) return
    cancel()
    if (!dates.value.length) return
    value.value = selection.value === "multiple" ? [] : null
    commit(value.value)
  }
  function select(input: CalendarInputValue) {
    if (options.value.disabled) return
    if (input == null || (Array.isArray(input) && !input.length)) return clear()
    const parsed = parse(input)
    const next = resolveTime(parsed, options.value, options.value.type ?? "date")
    rejected.value = !!parsed && !next
    const list = dateList(next)
    const [start, end] = list
    if (!start) return
    if (selection.value === "multiple" && list.length > (options.value.maxSelected ?? Infinity)) return
    if (
      selection.value === "range"
        ? !end || blocked.value(wall(start), wall(end))
        : list.some((d) => blocked.value(wall(d)))
    )
      return
    cancel()
    value.value = next
    commit(value.value)
  }
  function hover(date: Date) {
    if (!anchor.value) return
    const range = ordered(anchor.value, date)
    preview.value = blocked.value(wall(range.start), wall(range.end)) ? null : range
    previewChanged?.(preview.value)
  }
  function withTime(date: Date, index: number) {
    const original = dates.value[index]
    if (!original) return date
    const time = wallTime(original, zone.value)
    const target = wall(date)
    target.setUTCHours(time.getUTCHours(), time.getUTCMinutes(), time.getUTCSeconds(), time.getUTCMilliseconds())
    return instant(target, zone.value, original)
  }
  function pick(date: Date) {
    if (blocked.value(wall(date))) return
    const has = walls.value.some((day) => +day === +wall(date))
    if (selection.value === "multiple") {
      select(has ? dates.value.filter((d) => +wall(d) !== +wall(date)) : [...dates.value, date])
    } else if (selection.value === "range") {
      if (!anchor.value) {
        anchor.value = date
        hover(date)
        return
      }
      const range = ordered(anchor.value, date)
      const start = withTime(range.start, 0),
        end = withTime(range.end, 1)
      if (start && end) select({ start, end })
    } else if (has) clear()
    else {
      const next = withTime(date, 0)
      if (next) select(next)
    }
  }
  return {
    value,
    invalid,
    referenceDate,
    rejected,
    dates,
    walls,
    selection,
    blocked,
    anchor,
    preview,
    select,
    pick,
    cancel,
    clear,
    hover
  }
}
