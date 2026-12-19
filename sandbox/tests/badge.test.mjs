import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses } from "../../playground/shared/testing/badge.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого Badge prop есть отдельный сценарий и все props доступны в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Практические сочетания проверяют варианты, point, close event, slots и RTL", () => {
  for (const id of ["variants", "point-label", "removable", "rich-slot", "point-and-close", "rtl"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"content":"font-bold","point":"bg-rose-500"}'), {
    content: "font-bold",
    point: "bg-rose-500"
  })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
