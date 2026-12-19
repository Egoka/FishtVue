import { expect, it } from "vitest"
import { readDate, formatCalendarDate, normalizeSelection, wallTime, instant } from "./calendarHandler"
it("принимает timestamp 0 и сортирует даты", () => {
  expect(normalizeSelection({ start: 0, end: 10 }, "range", "UTC")).toEqual({ start: new Date(0), end: new Date(10) })
  expect(normalizeSelection([86400000, 0, 1], "multiple", "UTC")).toEqual([new Date(0), new Date(86400000)])
  expect(readDate("2025-02-29", "UTC")).toBeNull()
})
it("учитывает зону и формат", () => {
  const date = readDate("2024-02-29", "Europe/Moscow")!
  expect(date.toISOString()).toBe("2024-02-28T21:00:00.000Z")
  expect(formatCalendarDate(date, "DD.MM.YYYY HH:mm", "ru", "Europe/Moscow")).toBe("29.02.2024 00:00")
})
it("пропускает разрыв DST и сохраняет смещение при повторе", () => {
  const zone = "America/New_York"
  expect(readDate("2024-03-10T02:30", zone)).toBeNull()
  const late = new Date("2024-11-03T06:30Z")
  const parts = wallTime(late, zone)
  expect(instant(parts, zone, late)).toEqual(late)
  expect(instant(parts, zone)).toEqual(new Date("2024-11-03T05:30Z"))
})
import { applyTime, dateList, hour12, unitValues, validZone, mergeOptions } from "./calendarHandler"
import { vi } from "vitest"
it("разбирает части даты, маски, ISO со смещением и отклоняет невалидный ввод", () => {
  const date = new Date("2024-02-29T18:35:12.123Z")
  expect(
    readDate({ year: 2024, month: 2, day: 29, hours: 18, minutes: 35, seconds: 12, milliseconds: 123 }, "UTC")
  ).toEqual(date)
  expect(readDate({ year: 2023, month: 2, day: 29 })).toBeNull()
  expect(readDate("2024-02-29T20:35:12.123+02:00")).toEqual(date)
  expect(readDate("29.02.2024", "UTC")).toEqual(new Date("2024-02-29"))
  expect(readDate("02/29/2024", "UTC", ["MM/DD/YYYY"])).toEqual(new Date("2024-02-29"))
  for (const raw of [null, undefined, "", "xyz", NaN, new Date(NaN)]) expect(readDate(raw)).toBeNull()
  expect(normalizeSelection({ start: date, end: "bad" }, "range")).toBeNull()
  expect(normalizeSelection({ start: date, end: date }, "single")).toBeNull()
  expect(dateList(null)).toEqual([])
  expect(normalizeSelection(["bad", date], "multiple", "UTC")).toEqual([new Date("2024-02-29")])
})
it("выводит токены, литералы и локализованные названия", () => {
  const d = new Date("2024-02-01T18:05:02.321Z")
  const format = (mask: string) => formatCalendarDate(d, mask, "en-US", "UTC")
  expect(format("[Date] YY M MM MMM MMMM D DD Do d dd W WW WWW WWWW")).toBe(
    "Date 24 2 02 Feb February 1 01 1st 5 05 T Th Thu Thursday"
  )
  expect(format("H HH h hh m mm s ss S SS SSS A a ZZ ZZZ")).toBe("18 18 6 06 5 05 2 02 3 32 321 PM pm +0000 +00:00")
  expect(format("L ZZZZ")).toContain("Universal")
  expect(formatCalendarDate(d, "DD MMMM YYYY", "ru", "UTC")).toBe("01 февраля 2024")
  expect(formatCalendarDate(d, "ZZZ", "en", "America/New_York")).toBe("-05:00")
  expect(hour12({ hourCycle: "locale", locale: "en-US" })).toBe(true)
  expect(hour12({ hourCycle: "24" })).toBe(false)
})
it("ограничивает точность и независимо округляет обе границы", () => {
  const d = new Date("2024-02-29T16:08:09.123Z")
  const opts = { timeRules: "auto", timezone: "UTC" } as const
  expect(applyTime(d, opts, 0, "date")).toEqual(new Date("2024-02-29"))
  expect(applyTime(d, opts, 1, "date")).toEqual(new Date("2024-02-29T23:59:59.999Z"))
  expect(applyTime(d, opts, 1)).toEqual(new Date("2024-02-29T16:08:59.999Z"))
  expect(
    applyTime(d, { timeRules: [{ minutes: [0, 15] }, { minutes: 50 }], timezone: "UTC" }, 1)?.getUTCMinutes()
  ).toBe(50)
  expect(applyTime(d, { timeRules: { minutes: [] } })).toBeNull()
  expect(unitValues("hours", (n) => n === 2, d)).toEqual([2])
  expect(unitValues("minutes", { min: 15, max: 45, interval: 15 }, d)).toEqual([15, 30, 45])
  expect(mergeOptions({ x: true, y: 5 }, { x: false, y: 0 })).toEqual({ x: false, y: 0 })
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  try {
    expect(validZone("UTC")).toBe("UTC")
    expect(validZone("Unknown/City")).toBeUndefined()
    expect(warn).toHaveBeenCalledOnce()
  } finally {
    warn.mockRestore()
  }
})
