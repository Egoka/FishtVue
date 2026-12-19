import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses, parseStyle } from "../../playground/shared/testing/alert.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого Alert prop есть отдельный сценарий и все props доступны в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют типы, автоисчезновение, ручное закрытие, Teleport и slots", () => {
  for (const id of ["types", "auto-dismiss", "manual-close", "placement", "slots", "rtl", "hidden"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("JSON-редакторы стилей и classes ограничивают значения объектами", () => {
  assert.deepEqual(parseClasses('{"body":"rounded-xl"}'), { body: "rounded-xl" })
  assert.deepEqual(parseStyle('{"borderRadius":"12px"}'), { borderRadius: "12px" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseStyle(raw))
})
