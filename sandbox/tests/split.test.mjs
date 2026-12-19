import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, makePanels, parseClasses, parsePanels } from "../../playground/shared/testing/split.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый Split prop имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 8)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют ограничения, units, hidden/disabled, keyboard, persistence и slots", () => {
  for (const id of [
    "bounded-sidebar",
    "vertical-pixels",
    "three-panels",
    "hidden-panel",
    "disabled-panel",
    "keyboard",
    "persistence",
    "scoped-slots"
  ])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Генератор создаёт собственные панели для разных примеров", () => {
  assert.equal(makePanels("three").length, 3)
  assert.equal(makePanels("sidebar")[0].minSize, 18)
  assert.equal(makePanels("hidden")[0].hidden, true)
  assert.equal(makePanels("disabled")[0].disabled, true)
  assert.equal(makePanels("unknown").length, 2)
})

test("Редактор панелей проверяет структуру, уникальные имена и ограничения", () => {
  assert.deepEqual(parsePanels('[{"name":"left","size":30,"minSize":10,"maxSize":50}]'), [
    { name: "left", size: 30, minSize: 10, maxSize: 50 }
  ])
  for (const raw of [
    "null",
    "{}",
    '[{"name":""}]',
    '[{"name":"same"},{"name":"same"}]',
    '[{"name":"left","size":-1}]',
    '[{"name":"left","minSize":20,"maxSize":10}]',
    '[{"name":"left","hidden":"yes"}]'
  ])
    assert.throws(() => parsePanels(raw))
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"separator":"bg-emerald-500"}'), { separator: "bg-emerald-500" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
