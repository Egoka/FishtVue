import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, makeItems, parseClasses } from "../../playground/shared/testing/virtualscroller.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый VirtualScroller prop имеет уникальную секцию и доступен в свободной проверке", () => {
  assert.equal(keys.length, 16)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сценарии покрывают границы, ориентации, загрузку, события и exposed методы", () => {
  for (const id of [
    "below-threshold",
    "long-fixed",
    "variable-auto",
    "horizontal",
    "grid",
    "lazy-append",
    "throttled-scroll",
    "slots-methods"
  ])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("makeItems ограничивает размер набора и сохраняет стабильные данные", () => {
  assert.equal(makeItems(12).length, 12)
  assert.equal(makeItems(-2).length, 0)
  assert.equal(makeItems(20000).length, 10000)
  assert.equal(makeItems(2)[1].name, "Элемент 0002")
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"viewport":"ring-2 ring-sky-500"}'), { viewport: "ring-2 ring-sky-500" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
