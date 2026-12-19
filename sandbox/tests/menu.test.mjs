import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, makeGroups, parseClasses, parseGroups } from "../../playground/shared/testing/menu.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого Menu prop есть отдельный сценарий и все props доступны в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания охватывают keyboard, вложенность, disabled, slots и пустое меню", () => {
  for (const id of ["selection", "horizontal", "icon-menu", "nested", "keyboard", "slots", "empty"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Генератор ограничивает размер меню, а JSON-редактор проверяет типы", () => {
  assert.equal(
    makeGroups(5).reduce((total, group) => total + (group.items?.length ?? 0), 0),
    5
  )
  assert.equal(
    makeGroups(-2).reduce((total, group) => total + (group.items?.length ?? 0), 0),
    0
  )
  assert.equal(
    makeGroups(60).reduce((total, group) => total + (group.items?.length ?? 0), 0),
    40
  )
  assert.equal(parseGroups('[{"title":"Главная","items":[{"title":"Профиль"}]}]')[0].items?.[0].title, "Профиль")
  for (const raw of ["null", "{}", '[{"items":[null]}]', '[{"items":[{"title":1}]}]'])
    assert.throws(() => parseGroups(raw))
})

test("Редактор classes принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseClasses('{"item":"text-emerald-700"}'), { item: "text-emerald-700" })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseClasses(raw))
})
