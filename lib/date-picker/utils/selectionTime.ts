import type { CalendarValue, CalendarTimeOptions, CalendarType } from "../CalendarTypes"
import { applyTime, dateList } from "fishtvue/utils/calendarHandler"

// Сначала нормализуем календарный порядок. После применения правил менять роли границ нельзя.
export function resolveTime(
  value: CalendarValue,
  options: CalendarTimeOptions,
  type: CalendarType = "time"
): CalendarValue {
  if (!value || Array.isArray(value) || !options.timeRules) return value
  const adjust = (date: Date, index: number) => {
    const next = applyTime(date, options, index, type)
    // Предикат может зависеть от итоговой даты или другого разряда времени.
    if (!next || +next === +date) return next
    const checked = applyTime(next, options, index, type)
    return checked && +checked === +next ? next : null
  }
  if (value instanceof Date) return adjust(value, 0)
  const start = adjust(value.start, 0),
    end = adjust(value.end, 1)
  return start && end && start <= end ? { start, end } : null
}
export function invalidTime(value: CalendarValue, options: CalendarTimeOptions, type: CalendarType = "time") {
  if (!value || !options.timeRules) return false
  const resolved = dateList(resolveTime(value, options, type))
  return dateList(value).some((date, i) => +date !== Number(resolved[i]))
}
