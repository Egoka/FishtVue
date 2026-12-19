import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseTableClasses, parseTableData } from "../../playground/shared/testing/table.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый prop Table имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 32)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют обработку данных, редактирование, asyncData и слоты", () => {
  for (const id of [
    "operations",
    "group-summary",
    "editable-workflow",
    "async-local",
    "slots",
    "empty-filter",
    "virtual-large"
  ])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
})

test("Редакторы JSON проверяют записи и классы Table", () => {
  const rows = parseTableData('[{"id":1,"name":"Анна"}]')
  assert.equal(rows[0].name, "Анна")
  assert.deepEqual(parseTableClasses('{"table":"min-w-full","mark":"font-bold"}'), {
    table: "min-w-full",
    mark: "font-bold"
  })
  for (const raw of ["null", "{}", '[1,"row"]']) assert.throws(() => parseTableData(raw))
  for (const raw of ["null", "[]", '{"unknown":"block"}', '{"table":false}'])
    assert.throws(() => parseTableClasses(raw))
})
