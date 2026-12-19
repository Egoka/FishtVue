import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseSelectProps } from "../../playground/shared/testing/pagination.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый Pagination prop имеет уникальную секцию и доступен в свободной проверке", () => {
  assert.equal(keys.length, 11)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сценарии покрывают границы, выбор размера, модель и видимые номера страниц", () => {
  for (const id of ["empty", "single-page", "last-page", "many-pages", "choose-size", "controlled-model"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Редактор selectProps принимает объект и отклоняет JSON иных типов", () => {
  assert.deepEqual(parseSelectProps('{"maxVisible":5,"searchable":false}'), {
    maxVisible: 5,
    searchable: false
  })
  for (const raw of ["null", "[]", '"text"', "12"]) assert.throws(() => parseSelectProps(raw))
})
