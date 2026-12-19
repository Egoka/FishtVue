import { isValid, parseISO, parse } from "date-fns"
import { ru, enUS } from "date-fns/locale"
import { convertMask } from "fishtvue/utils/dateHandler"
import type {
  CalendarDate,
  CalendarValue,
  CalendarInputValue,
  CalendarSelection,
  CalendarTimeOptions,
  TimeUnit,
  TimeRule,
  CalendarType,
  CalendarRange
} from "../date-picker/CalendarTypes"

// Внутренняя календарная арифметика читает UTC-поля как настенные часы заданного пояса.
// В публичной модели Date всегда представляет реальный момент времени.
const formatters = new Map<string, Intl.DateTimeFormat>()
export function formatter(locale: string, timezone: string | undefined, options: Intl.DateTimeFormatOptions) {
  const key = JSON.stringify([locale, timezone, options])
  let result = formatters.get(key)
  if (!result) {
    result = new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options, timeZone: timezone })
    if (formatters.size >= 128) formatters.clear()
    formatters.set(key, result)
  }
  return result
}
export function validZone(zone?: string) {
  if (!zone) return undefined
  try {
    formatter("en", zone, { year: "numeric" })
    return zone
  } catch {
    console.warn("FishtVue Calendar: неизвестный часовой пояс", zone)
    return undefined
  }
}
export function wallTime(date: Date, zone?: string) {
  if (zone === "UTC") return new Date(date)
  if (!zone) return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  const parts = formatter("en-US", zone, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23"
  }).formatToParts(date)
  const fields = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]))
  const field = (key: Intl.DateTimeFormatPartTypes) => {
    const value = fields[key]
    if (value === undefined) throw new RangeError(`Intl.DateTimeFormat: отсутствует поле ${key}`)
    return value
  }
  const result = new Date(0)
  result.setUTCFullYear(field("year"), field("month") - 1, field("day"))
  result.setUTCHours(field("hour"), field("minute"), field("second"), date.getMilliseconds())
  return result
}
export const DAY = 86400000
export function instant(wall: Date, zone?: string, previous?: Date): Date | null {
  if (!isValid(wall)) return null
  if (zone === "UTC") return new Date(wall)
  const offset = (timestamp: number) => +wallTime(new Date(timestamp), zone) - timestamp
  // Проверяем оба смещения на границе DST. В разрыве ни один кандидат не совпадёт.
  const offsets = new Set([offset(+wall - DAY), offset(+wall + DAY)])
  const candidates = [...offsets].map((delta) => new Date(+wall - delta)).filter((d) => +wallTime(d, zone) === +wall)
  if (previous && candidates.length > 1) {
    const same = candidates.find((d) => offset(+d) === offset(+previous))
    if (same) return same
  }
  return candidates[0] ?? null
}
export function midnight(wall: Date) {
  const result = new Date(wall)
  result.setUTCHours(0, 0, 0, 0)
  return result
}
export function dateKey(wall: Date) {
  const iso = wall.toISOString()
  return iso.slice(0, iso.indexOf("T"))
}
export function readDate(
  value: CalendarDate | undefined | null,
  zone?: string,
  formats: string[] = [],
  locale = "en"
): Date | null {
  if (value == null || value === "") return null
  if (value instanceof Date || typeof value === "number") return isValid(value) ? new Date(value) : null
  if (typeof value === "string") {
    const input = value.trim()
    if (/^\d{4}-\d{2}-\d{2}(?:[T ]|$)/.test(input)) {
      if (/[T ].*(Z|[+-]\d{2}(?::?\d{2})?)$/i.test(input)) {
        const date = parseISO(input)
        return isValid(date) ? date : null
      }
      return instant(parseISO(input + (input.length === 10 ? "T00:00Z" : "Z")), zone)
    }
    for (const mask of [...formats, "DD.MM.YYYY", "YYYY/MM/DD", "DD MMMM YYYY"]) {
      try {
        const parsed = parse(input, convertMask(mask), new Date(2000, 0, 1), {
          locale: locale.startsWith("ru") ? ru : enUS
        })
        if (isValid(parsed)) return instant(wallTime(parsed), zone)
      } catch {
        continue
      }
    }
    return null
  }
  const { year, month, day, hours = 0, minutes = 0, seconds = 0, milliseconds = 0 } = value
  const wall = new Date(0)
  wall.setUTCFullYear(year, month - 1, day)
  wall.setUTCHours(hours, minutes, seconds, milliseconds)
  if (
    wall.getUTCFullYear() !== year ||
    wall.getUTCMonth() !== month - 1 ||
    wall.getUTCDate() !== day ||
    wall.getUTCHours() !== hours ||
    wall.getUTCMinutes() !== minutes ||
    wall.getUTCSeconds() !== seconds ||
    wall.getUTCMilliseconds() !== milliseconds
  )
    return null
  return instant(wall, zone)
}
export function normalizeSelection(
  input: CalendarInputValue | undefined,
  selection: CalendarSelection,
  zone?: string,
  formats?: string[],
  locale?: string
): CalendarValue {
  const read = (raw: CalendarDate) => readDate(raw, zone, formats, locale)
  if (selection === "multiple") {
    const dates = new Map<string, Date>()
    if (Array.isArray(input))
      for (const raw of input) {
        const date = read(raw)
        if (date) {
          const wall = midnight(wallTime(date, zone))
          dates.set(dateKey(wall), instant(wall, zone) ?? date)
        }
      }
    return [...dates.values()].sort((a, b) => +a - +b)
  }
  if (input == null || Array.isArray(input)) return null
  if (typeof input === "object" && "start" in input) {
    if (selection !== "range") return null
    const start = read(input.start),
      end = read(input.end)
    if (!start || !end) return null
    return ordered(start, end)
  }
  return selection === "single" ? read(input) : null
}
export function ordered(a: Date, b: Date): CalendarRange {
  return a <= b ? { start: new Date(a), end: new Date(b) } : { start: new Date(b), end: new Date(a) }
}
export function dateList(value: CalendarValue): Date[] {
  if (!value) return []
  if (Array.isArray(value)) return value
  return value instanceof Date ? [value] : [value.start, value.end]
}
export function hour12(options: CalendarTimeOptions) {
  return (
    options.hourCycle === "12" ||
    ((!options.hourCycle || options.hourCycle === "locale") &&
      !!formatter(options.locale ?? "en", options.timezone, { hour: "numeric" }).resolvedOptions().hour12)
  )
}
export function formatCalendarDate(date: Date, mask: string, locale = "en", zone?: string) {
  const wall = wallTime(date, zone)
  const pad = (n: number) => String(n).padStart(2, "0")
  const month = wall.getUTCMonth() + 1,
    day = wall.getUTCDate(),
    hours = wall.getUTCHours()
  const weekday = wall.getUTCDay()
  const parts = (options: Intl.DateTimeFormatOptions) => formatter(locale, zone, options).format(date)
  const offset = (+wall - +date) / 60000
  const sign = offset < 0 ? "-" : "+"
  const offsetHours = sign + pad(Math.floor(Math.abs(offset) / 60))
  const offsetMinutes = pad(Math.abs(offset) % 60)
  const suffix = day >= 11 && day <= 13 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th")
  const tokens: Record<string, () => string> = {
    YYYY: () => String(wall.getUTCFullYear()).padStart(4, "0"),
    YY: () => pad(wall.getUTCFullYear() % 100),
    M: () => String(month),
    MM: () => pad(month),
    MMM: () => parts({ month: "short" }),
    MMMM: () => {
      if (!mask.includes("D")) return parts({ month: "long" })
      const name = formatter(locale, zone, { day: "numeric", month: "long" })
        .formatToParts(date)
        .find((p) => p.type === "month")?.value
      // В японской и китайской локалях суффикс месяца хранится в соседнем literal.
      return name && !/^\p{Number}+$/u.test(name) ? name : parts({ month: "long" })
    },
    D: () => String(day),
    DD: () => pad(day),
    Do: () => String(day) + (locale.startsWith("en") ? suffix : ""),
    d: () => String(weekday + 1),
    dd: () => pad(weekday + 1),
    W: () => parts({ weekday: "narrow" }),
    WW: () => parts({ weekday: "short" }).slice(0, 2),
    WWW: () => parts({ weekday: "short" }),
    WWWW: () => parts({ weekday: "long" }),
    H: () => String(hours),
    HH: () => pad(hours),
    h: () => String(hours % 12 || 12),
    hh: () => pad(hours % 12 || 12),
    m: () => String(wall.getUTCMinutes()),
    mm: () => pad(wall.getUTCMinutes()),
    s: () => String(wall.getUTCSeconds()),
    ss: () => pad(wall.getUTCSeconds()),
    A: () => (hours < 12 ? "AM" : "PM"),
    a: () => (hours < 12 ? "am" : "pm"),
    L: () => parts({ dateStyle: "short" }),
    ZZ: () => offsetHours + offsetMinutes,
    ZZZ: () => offsetHours + ":" + offsetMinutes,
    ZZZZ: () =>
      formatter(locale, zone, { timeZoneName: "long" })
        .formatToParts(date)
        .find((p) => p.type === "timeZoneName")!.value
  }
  return mask.replace(/\[[^\]]*\]|YYYY|YY|M{1,4}|Do|DD?|dd?|W{1,4}|HH?|hh?|mm?|ss?|S{1,3}|A|a|Z{2,4}|L/g, (token) => {
    if (token.startsWith("[")) return token.slice(1, -1)
    if (token.startsWith("S")) return String(wall.getUTCMilliseconds()).padStart(3, "0").slice(0, token.length)
    return tokens[token]?.() ?? token
  })
}
export const timeUnits: TimeUnit[] = ["hours", "minutes", "seconds", "milliseconds"]
export function timeParts(wall: Date) {
  return {
    hours: wall.getUTCHours(),
    minutes: wall.getUTCMinutes(),
    seconds: wall.getUTCSeconds(),
    milliseconds: wall.getUTCMilliseconds()
  }
}
export function unitValues(unit: TimeUnit, rule: TimeRule | undefined, date: Date) {
  const max = { hours: 23, minutes: 59, seconds: 59, milliseconds: 999 }[unit]
  const values = Array.from({ length: max + 1 }, (_, i) => i)
  if (rule === undefined) return values
  if (typeof rule === "number") return values.filter((n) => n === rule)
  if (Array.isArray(rule)) return values.filter((n) => rule.includes(n))
  if (typeof rule === "function") return values.filter((n) => rule(n, new Date(date)))
  const { min = 0, max: limit = max, interval = 1 } = rule
  return values.filter((n) => n >= min && n <= limit && (n - min) % Math.max(1, interval) === 0)
}
export function timeRule(options: CalendarTimeOptions, index: number, unit: TimeUnit, type: CalendarType) {
  const rules = options.timeRules
  if (rules === "auto") {
    const visible =
      type === "date" ? 0 : { hour: 1, minute: 2, second: 3, millisecond: 4 }[options.precision ?? "minute"]
    if (timeUnits.indexOf(unit) >= visible)
      return index ? { hours: 23, minutes: 59, seconds: 59, milliseconds: 999 }[unit] : 0
    return
  }
  return (Array.isArray(rules) ? rules[index] : rules)?.[unit]
}
export function applyTime(date: Date, options: CalendarTimeOptions, index = 0, type: CalendarType = "time") {
  if (!options.timeRules) return new Date(date)
  const wall = wallTime(date, options.timezone)
  const fields = timeParts(wall)
  for (const unit of timeUnits) {
    const rule = timeRule(options, index, unit, type)
    if (rule === undefined) continue
    const values = unitValues(unit, rule, date)
    if (!values.length) return null
    const current = fields[unit]
    fields[unit] = values.reduce((best, n) => (Math.abs(n - current) < Math.abs(best - current) ? n : best))
  }
  wall.setUTCHours(fields.hours, fields.minutes, fields.seconds, fields.milliseconds)
  return instant(wall, options.timezone, date)
}
export function mergeOptions<T extends object>(defaults: Partial<T> | undefined, props: T): T {
  const result = { ...defaults } as T
  for (const key of Object.keys(props) as (keyof T)[]) if (props[key] != null) result[key] = props[key]
  return result
}
