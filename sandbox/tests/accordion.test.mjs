import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, makeItems, parseClasses, parseItems } from "../../playground/shared/testing/accordion.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый Accordion prop имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 6)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют закрытие, multiple, slots, compound API, keyboard и пустой набор", () => {
  for (const id of ["single-open", "multiple-open", "custom-slots", "compound-api", "keyboard-a11y", "empty"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Генератор ограничивает число секций, а редактор валидирует AccordionItemData", () => {
  assert.equal(makeItems(5, [0, 2]).length, 5)
  assert.equal(makeItems(-1).length, 0)
  assert.equal(makeItems(30).length, 20)
  assert.deepEqual(parseItems('[{"key":"one","title":"Одна секция"}]'), [{ key: "one", title: "Одна секция" }])
  for (const raw of ["null", "{}", '[{"title":1}]', "[null]"]) assert.throws(() => parseItems(raw))
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"header":"text-emerald-700"}'), { header: "text-emerald-700" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
