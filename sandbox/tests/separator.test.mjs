import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses } from "../../playground/shared/testing/separator.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый Separator prop имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 6)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют slot, ориентации, gradient, full и RTL", () => {
  for (const id of ["horizontal-caption", "vertical-sections", "full-content", "gradient-range", "rtl-logical"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"line":"via-emerald-500"}'), { line: "via-emerald-500" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
