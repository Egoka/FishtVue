import { test } from "node:test"
import assert from "node:assert/strict"
import {
  chapters,
  groups,
  parseSelectJson,
  makeOptions,
  selectionText
} from "../../playground/shared/testing/select.ts"

const cases = chapters.flatMap((c) => c.items)

test("Каждый Select prop проверяется отдельно и в свободной секции", () => {
  const keys = Object.values(groups).flat()
  assert.equal(new Set(cases.map((s) => s.id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((s) => s.id === key && s.keys.length === 1 && s.keys[0] === key),
      key
    )
  assert.equal(cases.find((s) => s.id === "compound").initial.options, undefined)
})

test("Редактор не смешивает ключи разных типов и сохраняет массивы", () => {
  for (const value of [null, 0, "0", ["a", 0], [], ""])
    assert.deepEqual(parseSelectJson("modelValue", JSON.stringify(value)), value)
  assert.equal(
    selectionText(
      [
        { code: 1, name: "А" },
        { code: 2, name: "Б" }
      ],
      "name"
    ),
    "А, Б"
  )
  assert.equal(selectionText([], "value"), "—")
})

test("Проверка JSON отклоняет невалидные options и опасные поля настроек окна", () => {
  for (const raw of ["null", "[null]", "[{}]", "[true]", "[[1]]", '[{"id":1,"value":{}}]'])
    assert.throws(() => parseSelectJson("options", raw))
  for (const raw of ['{"strategy":"bad"}', '{"modelValue":true}', '{"onClick":"bad"}'])
    assert.throws(() => parseSelectJson("fixWindowProps", raw))
  for (const key of ["classes", "options", "fixWindowProps"]) {
    const value = cases.find((s) => s.id === key).initial[key]
    assert.deepEqual(parseSelectJson(key, JSON.stringify(value)), value)
  }
})

test("Граница виртуализации и смена источника данных", () => {
  for (const count of [0, 100, 101, 1000]) {
    const options = makeOptions(count)
    assert.equal(options.length, count)
    assert.equal(new Set(options.map((o) => o.id)).size, count)
  }
})
