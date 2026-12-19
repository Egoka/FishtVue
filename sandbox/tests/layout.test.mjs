import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses, parseDimension } from "../../playground/shared/testing/layout.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого InputLayout prop есть отдельный сценарий, а свободная секция содержит все props", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(chapters.at(-1).items[0].keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Комбинации покрывают режимы, ошибки, слоты, очистку и адаптивные adornments", () => {
  for (const id of [
    "style-modes",
    "validation",
    "help-and-slots",
    "loading-disabled",
    "clear-event",
    "adaptive-adornments",
    "layout-sizing"
  ])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Редактор classes ограничивает карту публичными ключами, размеры поддерживают px и CSS-строки", () => {
  assert.deepEqual(parseClasses('{"base":"rounded-xl","animation":""}'), { base: "rounded-xl", animation: "" })
  for (const raw of ["null", "[]", '{"unknown":"x"}', '{"base":12}']) assert.throws(() => parseClasses(raw))
  assert.equal(parseDimension("320"), 320)
  assert.equal(parseDimension("24rem"), "24rem")
  assert.equal(parseDimension(""), undefined)
})
