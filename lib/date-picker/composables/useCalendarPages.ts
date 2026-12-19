import { computed, ref, onMounted, onBeforeUnmount, watch, nextTick, type ComputedRef, type Ref } from "vue"
import { buildGrid, shift, startPage, plusDays } from "../utils/calendarGrid"
import { boundary } from "../utils/datePattern"
import { dateKey, instant, midnight, wallTime } from "fishtvue/utils/calendarHandler"
import type { DatePickerBaseProps } from "../DatePicker"
import type { CalendarView } from "../CalendarTypes"

function firstWeekday(code: string) {
  const locale = new Intl.Locale(code) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number }
    weekInfo?: { firstDay: number }
  }
  return (
    locale.getWeekInfo?.().firstDay ??
    locale.weekInfo?.firstDay ??
    (["US", "CA", "JP", "BR", "IL", "IN", "KR", "MX", "PH", "TW"].includes(locale.maximize().region ?? "") ? 7 : 1)
  )
}
export function useCalendarPages(
  options: ComputedRef<DatePickerBaseProps>,
  selection: ComputedRef<Date[]>,
  root: Ref<HTMLElement | undefined>,
  emitPage: (value: Date) => void,
  blocked: ComputedRef<(day: Date) => boolean>
) {
  const zone = computed(() => options.value.timezone)
  const view = ref<CalendarView>(options.value.view ?? "month")
  const first = computed(() => options.value.firstDayOfWeek ?? firstWeekday(options.value.locale ?? "en"))
  const today = ref<Date>()
  const viewport = ref<number>()
  const panelWidth = computed(() => (options.value.weekNumbers || options.value.isoWeekNumbers ? 19.5 : 17.5))
  const rem = ref(16)
  const columns = computed(() => {
    const requested = Math.max(1, Math.floor(options.value.columns ?? 1))
    return viewport.value
      ? Math.max(1, Math.min(requested, Math.floor((viewport.value - 2) / (panelWidth.value * rem.value))))
      : requested
  })
  const count = computed(() => columns.value * Math.max(1, Math.floor(options.value.rows ?? 1)))
  const step = computed(() => Math.max(1, Math.floor(options.value.step ?? count.value)))
  const pageOf = (day: Date) => startPage(day, view.value, first.value)
  const add = (day: Date, n: number) => shift(day, view.value, n)
  const lower = computed(() => boundary(options.value.minPage ?? options.value.minDate, zone.value))
  const upper = computed(() => boundary(options.value.maxPage ?? options.value.maxDate, zone.value))
  function overlaps(start: Date, end: Date) {
    return (!lower.value || lower.value < end) && (!upper.value || upper.value >= start)
  }
  const limit = (input: Date) => {
    const page = pageOf(input)
    const min = lower.value
    const max = upper.value
    const last = max && add(pageOf(max), 1 - count.value)
    const result = last && page > last ? last : page
    return min && result < pageOf(min) ? pageOf(min) : result
  }
  const source = () => boundary(options.value.page, zone.value) ?? selection.value[0] ?? today.value
  const page = ref<Date>()
  const cursor = ref<Date>()
  const pages = computed(() =>
    page.value
      ? Array.from({ length: count.value }, (_, i) => {
          const start = add(page.value!, i)
          return {
            start,
            rows: buildGrid(
              start,
              view.value === "day" && (options.value.dayContext ?? (count.value === 1 ? "week" : "day")) === "week"
                ? "week"
                : view.value,
              first.value,
              options.value.trimWeeks ?? true,
              !!options.value.isoWeekNumbers,
              zone.value
            )
          }
        })
      : []
  )
  function visible(day: Date) {
    return page.value && page.value <= day && day < add(page.value, count.value)
  }
  function reset() {
    const initial = source()
    if (!initial) return
    const pos = Math.trunc(options.value.initialPagePosition ?? 1)
    const index = Math.max(0, Math.min(count.value - 1, pos < 0 ? count.value + pos : pos - 1))
    page.value = limit(add(initial, -index))
    cursor.value = selection.value[0] && visible(selection.value[0]) ? selection.value[0] : initial
  }
  watch(
    [
      () => options.value.page,
      () => options.value.initialPagePosition,
      zone,
      first,
      view,
      () => options.value.minPage,
      () => options.value.maxPage,
      () => options.value.minDate,
      () => options.value.maxDate
    ],
    reset,
    { immediate: true }
  )
  watch(
    () => options.value.view,
    (v) => (view.value = v ?? "month")
  )
  watch(
    () => selection.value[0]?.getTime(),
    () => {
      const day = selection.value[0]
      if (day && !visible(day) && options.value.page == null) reset()
    }
  )
  watch(count, () => {
    if (!page.value || options.value.initialPagePosition) reset()
    else page.value = limit(page.value)
  })
  let observer: ResizeObserver | undefined
  function resize() {
    rem.value = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const parent = root.value?.parentElement
    const available = parent && !parent.hasAttribute("data-calendar-picker") ? parent.clientWidth : 0
    viewport.value = Math.min(window.innerWidth - 16, available || Infinity)
  }
  function markToday() {
    today.value = midnight(wallTime(new Date(), zone.value))
  }
  onMounted(() => {
    markToday()
    if (!page.value) reset()
    resize()
    if (typeof ResizeObserver !== "undefined" && root.value?.parentElement) {
      observer = new ResizeObserver(resize)
      observer.observe(root.value.parentElement)
    }
    window.addEventListener("resize", resize)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    if (typeof window !== "undefined") window.removeEventListener("resize", resize)
  })
  watch(zone, markToday)
  function go(day: Date) {
    const next = limit(day)
    if (+next !== Number(page.value)) {
      page.value = next
      emitPage(instant(next, zone.value) ?? next)
    }
    cursor.value = visible(day) ? day : next
  }
  function moveTo(date: Date) {
    go(midnight(wallTime(date, zone.value)))
  }
  function moveBy(n: number) {
    if (page.value) go(add(page.value, n))
  }
  function moveToToday() {
    markToday()
    go(today.value!)
  }
  function moveToSelection(edge: "start" | "end" = "start") {
    const target = selection.value.at(edge === "end" ? -1 : 0)
    if (target) go(target)
  }
  const prev = () => moveBy(-step.value)
  const next = () => moveBy(step.value)
  const canPrev = computed(() => !!page.value && limit(add(page.value, -step.value)) < page.value)
  const canNext = computed(() => !!page.value && limit(add(page.value, step.value)) > page.value)
  function focusWall(day?: Date) {
    if (day) {
      cursor.value = day
      if (!visible(day)) go(day)
    }
    void nextTick(() => {
      const el = root.value
      const key = cursor.value && dateKey(cursor.value)
      const target =
        el?.querySelector<HTMLButtonElement>('[data-date="' + key + '"][data-outside="false"]:not([disabled])') ??
        el?.querySelector<HTMLButtonElement>('[data-date-picker-day][tabindex="0"]')
      target?.focus({ preventScroll: true })
    })
  }
  function focusDate(day?: Date) {
    focusWall(day ? midnight(wallTime(day, zone.value)) : undefined)
  }
  function keydown(event: KeyboardEvent, day: Date, rtl: boolean) {
    const offset = (day.getUTCDay() + 7 - first.value) % 7
    const moves: Record<string, number> = {
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -offset,
      End: 6 - offset
    }
    const move = moves[event.key]
    const target =
      event.key === "PageUp" || event.key === "PageDown"
        ? shift(day, "month", (event.altKey ? 12 : 1) * (event.key === "PageUp" ? -1 : 1))
        : typeof move === "number"
          ? plusDays(day, move)
          : undefined
    if (!target) return
    event.preventDefault()
    const direction = Math.sign(+target - +day)
    if (!direction) return
    if (options.value.selection === "multiple" && selection.value.length >= (options.value.maxSelected ?? Infinity)) {
      const candidates = direction > 0 ? selection.value : selection.value.slice().reverse()
      const chosen = candidates.find((d) => (+d - +target) * direction >= 0 && !blocked.value(d))
      if (chosen) focusWall(chosen)
      return
    }
    let candidate = target
    // Не теряем фокус при переходе через выходные или границу доступного периода.
    for (let i = 0; i < 366; i++) {
      if (!overlaps(pageOf(candidate), add(pageOf(candidate), 1))) return
      if (!blocked.value(candidate)) return focusWall(candidate)
      candidate = plusDays(candidate, direction)
    }
  }
  return {
    pages,
    page,
    cursor,
    columns,
    panelWidth,
    view,
    today,
    first,
    go,
    overlaps,
    moveBy,
    moveTo,
    moveToToday,
    moveToSelection,
    prev,
    next,
    canPrev,
    canNext,
    focusDate,
    keydown
  }
}
