import assert from "node:assert/strict"
import { test } from "node:test"
import {
  chapters,
  groups,
  formatDateModel,
  parseCalendarModel,
  parseDisabledDates
} from "../../playground/shared/testing/calendar.ts"
import { matches } from "../../playground/shared/testing/scenarios.ts"

test("Все props Calendar имеют отдельную секцию и доступны в свободной проверке", () => {
  const cases = chapters.flatMap((chapter) => chapter.items)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  const keys = Object.values(groups).flat()
  assert.deepEqual(cases.at(-1).keys, keys)
  assert.ok(
    matches(
      cases.find(({ id }) => id === "appointment"),
      "timezone"
    )
  )
  assert.ok(
    !matches(
      cases.find(({ id }) => id === "bounds"),
      "timezone"
    )
  )
  assert.deepEqual(chapters[0].items.map(({ keys }) => keys[0]).sort(), [...keys].sort())
})

test("Редактор различает строку, timestamp, Date, диапазон и очистку", () => {
  const range = { start: "2026-12-12", end: "2026-12-16" }
  assert.deepEqual(parseCalendarModel(JSON.stringify(range)), range)
  assert.equal(parseCalendarModel("0"), 0)
  assert.equal(parseCalendarModel("null"), null)
  assert.throws(() => parseCalendarModel('{"start":"2026-12-12"}'))
  assert.throws(() => parseCalendarModel('["2026-12-12"]'))
  assert.equal(formatDateModel(new Date(0)).type, "Date")
  assert.equal(formatDateModel(range).type, "{ start, end }")
  assert.equal(formatDateModel(undefined).text, "undefined")
})

test("Список отключённых дней проверяет календарные даты", () => {
  assert.deepEqual(parseDisabledDates('["2028-02-29"]'), ["2028-02-29"])
  for (const raw of ['["2026-02-29"]', '["2026-12-32"]', "[null]", "null"]) {
    assert.throws(() => parseDisabledDates(raw))
  }
})

test("Сценарии передают нативные props Calendar и поддерживают множественный выбор", () => {
  const cases = chapters.flatMap((chapter) => chapter.items)
  const initial = (id) => cases.find((item) => item.id === id).initial
  assert.equal(initial("modelValue").modelValue.toISOString(), "2026-12-12T12:00:00.000Z")
  assert.equal(initial("modelValue").timezone, "UTC")
  assert.equal(initial("booking").selection, "range")
  assert.equal(initial("booking").columns, 2)
  assert.equal(initial("appointment").type, "datetime")
  assert.equal(initial("appointment").hourCycle, "24")
  assert.equal(initial("only-time").type, "time")
  assert.equal(initial("localized").weekNumbers, true)
  assert.equal(initial("multiple").selection, "multiple")
  assert.deepEqual(parseCalendarModel('["2026-12-12", 0]', "multiple"), ["2026-12-12", 0])
  assert.equal(parseCalendarModel("null", "multiple"), null)
  assert.throws(() => parseCalendarModel("[null]", "multiple"))
  assert.throws(() => parseCalendarModel("0", "multiple"))
})
