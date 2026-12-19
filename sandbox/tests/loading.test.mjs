import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses } from "../../playground/shared/testing/loading.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого Loading prop есть отдельный сценарий и все props доступны в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(chapters.at(-1).items[0].keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют типы анимаций, размеры, цвета, длительность и контекст ожидания", () => {
  for (const id of ["type-family", "scaled-action", "palette-size", "root-classes", "custom"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  assert.ok(cases.some((scenario) => scenario.samples.some((sample) => sample.type === "AtomSpinner")))
})

test("Редактор classes принимает root и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"root":"rounded-full"}'), { root: "rounded-full" })
  for (const raw of ["null", "[]", '"text"', "12", '{"root":42}']) assert.throws(() => parseClasses(raw))
})
