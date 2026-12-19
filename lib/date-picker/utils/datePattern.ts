import type {
  CalendarDate,
  CalendarDateRule,
  CalendarDateSource,
  CalendarRepeatRule,
  CalendarAttribute,
  CalendarGridOptions
} from "../CalendarTypes"
import { DAY, midnight, readDate, wallTime, instant } from "fishtvue/utils/calendarHandler"
import { weekday, shift, startMonth } from "./calendarGrid"

export function boundary(value?: CalendarDate, zone?: string) {
  const parsed = readDate(value, zone)
  return parsed ? midnight(wallTime(parsed, zone)) : undefined
}
function repeatMatcher(rule: CalendarRepeatRule, zone?: string, anchor?: Date) {
  const from = boundary(rule.from, zone) ?? anchor,
    until = boundary(rule.until, zone)
  const base = from ?? new Date(0)
  const alternatives = rule.on?.map((child) =>
    typeof child === "function" ? (day: Date) => child(instant(day, zone) ?? day) : repeatMatcher(child, zone, from)
  )
  return (wall: Date): boolean => {
    if ((from && wall < from) || (until && wall > until)) return false
    const day = wall.getUTCDate(),
      month = wall.getUTCMonth() + 1,
      year = wall.getUTCFullYear()
    if (rule.weekdays && !rule.weekdays.includes(weekday(wall))) return false
    if (rule.months && !rule.months.includes(month)) return false
    if (rule.years && !rule.years.includes(year)) return false
    const remaining = Math.round((+shift(startMonth(wall), "month", 1) - +wall) / DAY)
    if (rule.days && !rule.days.includes(day) && !rule.days.includes(-remaining)) return false
    if (rule.weeks && !rule.weeks.includes(Math.ceil(day / 7)) && !rule.weeks.includes(-Math.ceil(remaining / 7)))
      return false
    if (
      rule.ordinalWeekdays &&
      !rule.ordinalWeekdays.some(
        ([ordinal, w]) =>
          w === weekday(wall) && (ordinal === Math.ceil(day / 7) || ordinal === -Math.ceil(remaining / 7))
      )
    )
      return false
    if (rule.every) {
      const days = (+wall - +base) / DAY
      const years = year - base.getUTCFullYear()
      const months = years * 12 + month - 1 - base.getUTCMonth()
      const distance = { day: days, week: Math.floor(days / 7), month: months, year: years }[rule.every]
      if (distance % Math.max(1, rule.interval ?? 1) !== 0) return false
      if (rule.every === "week" && !rule.weekdays && !alternatives && weekday(wall) !== weekday(base)) return false
      if (
        ["month", "year"].includes(rule.every) &&
        !rule.days &&
        !rule.weekdays &&
        !rule.ordinalWeekdays &&
        !alternatives &&
        day !== base.getUTCDate()
      )
        return false
      if (rule.every === "year" && !rule.months && month !== base.getUTCMonth() + 1) return false
    }
    return !alternatives || alternatives.some((test) => test(wall))
  }
}
function compileRule(source: CalendarDateRule, zone?: string) {
  if (typeof source === "function") return { test: (wall: Date) => source(instant(wall, zone) ?? wall) }
  if (typeof source === "object" && !(source instanceof Date) && !("year" in source)) {
    const start = boundary(source.start, zone),
      end = boundary(source.end, zone)
    const repeat = source.repeat && repeatMatcher(source.repeat, zone, start)
    return { start, end, test: repeat }
  }
  const date = boundary(source, zone)
  return date ? { start: date, end: date, test: undefined } : { test: () => false }
}
function compile(source: CalendarDateSource | undefined, zone?: string) {
  const entries = source == null ? [] : Array.isArray(source) ? source : [source]
  const rules = entries.map((item) => compileRule(item, zone))
  return (a: Date, b = a) =>
    rules.find((rule) => {
      const lower = Math.max(+a, rule.start?.getTime() ?? -Infinity)
      const upper = Math.min(+b, rule.end?.getTime() ?? Infinity)
      if (lower > upper) return false
      if (!rule.test) return true
      for (let value = lower; value <= upper; value += DAY) if (rule.test(new Date(value))) return true
      return false
    })
}
export function constraints(options: CalendarGridOptions) {
  const zone = options.timezone
  const min = boundary(options.minDate, zone),
    max = boundary(options.maxDate, zone)
  const blocked = compile(options.disabledDates, zone)
  return (start: Date, end = start) =>
    Boolean(options.disabled || (min && start < min) || (max && end > max) || blocked(start, end))
}
export function decorate(attributes: CalendarAttribute[] = [], zone?: string) {
  const entries = attributes
    .map((attr) => ({ attr, match: compile(attr.dates, zone) }))
    .sort((a, b) => (a.attr.order ?? 0) - (b.attr.order ?? 0))
  return (wall: Date) =>
    entries.flatMap(({ attr, match }) => {
      const result = match(wall)
      if (!result) return []
      if (!attr.highlight) return [attr]
      const part = +wall === Number(result.start) ? "start" : +wall === Number(result.end) ? "end" : "middle"
      const segment = result.start && result.end && result.start < result.end && !result.test ? part : undefined
      const highlight =
        typeof attr.highlight === "object" ? { ...attr.highlight, ...attr.highlight[part] } : attr.highlight
      return [{ ...attr, segment, highlight } as CalendarAttribute]
    })
}
