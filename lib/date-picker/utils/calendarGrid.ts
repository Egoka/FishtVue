import { DAY, midnight, dateKey, instant } from "fishtvue/utils/calendarHandler"
import type { CalendarView } from "../CalendarTypes"

export function weekday(day: Date) {
  return day.getUTCDay() || 7
}
export function plusDays(day: Date, amount: number) {
  return new Date(+day + amount * DAY)
}
export function startWeek(day: Date, first: number) {
  return plusDays(midnight(day), -((weekday(day) - first + 7) % 7))
}
export function startMonth(date: Date) {
  const first = midnight(date)
  first.setUTCDate(1)
  return first
}
export function startPage(day: Date, view: CalendarView, first: number) {
  if (view === "month") return startMonth(day)
  return view === "week" ? startWeek(day, first) : midnight(day)
}
export function shift(day: Date, view: CalendarView, delta: number) {
  if (view !== "month") return plusDays(day, delta * (view === "day" ? 1 : 7))
  const result = startMonth(day)
  result.setUTCMonth(day.getUTCMonth() + delta + 1, 0)
  result.setUTCDate(Math.min(day.getUTCDate(), result.getUTCDate()))
  return result
}
function weekNumber(day: Date, first: number, iso: boolean) {
  // Номер всей строки определяет её четверг, даже при начале с воскресенья.
  const current = iso ? startWeek(plusDays(startWeek(day, first), (4 - first + 7) % 7), 1) : startWeek(day, first)
  const year = plusDays(current, iso ? 3 : 6).getUTCFullYear()
  const january = new Date(0)
  january.setUTCFullYear(year, 0, iso ? 4 : 1)
  return 1 + (+current - +startWeek(january, iso ? 1 : first)) / (7 * DAY)
}
export function buildGrid(page: Date, view: CalendarView, first: number, trim: boolean, iso: boolean, zone?: string) {
  const start = view === "day" ? page : startWeek(page, first)
  const end = shift(page, view, 1)
  const count = view === "day" ? 1 : view === "week" ? 7 : trim ? Math.ceil((+end - +start) / (7 * DAY)) * 7 : 42
  const cells = Array.from({ length: count }, (_, i) => {
    const wall = plusDays(start, i)
    const date = instant(wall, zone) ?? instant(new Date(+wall + DAY / 2), zone) ?? wall
    return {
      wall,
      id: dateKey(wall),
      date,
      day: wall.getUTCDate(),
      month: wall.getUTCMonth() + 1,
      year: wall.getUTCFullYear(),
      weekday: weekday(wall),
      weekNumber: weekNumber(wall, first, iso),
      currentMonth: view !== "month" || wall.getUTCMonth() === page.getUTCMonth()
    }
  })
  return Array.from({ length: Math.ceil(count / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}
