import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseFormStructure } from "../../playground/shared/testing/form.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый prop Form имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Основные сценарии проверяют ошибки, значения модели, событие отправки и смешанные поля", () => {
  for (const id of ["required", "validate-on-submit", "validate-on-input", "contact", "custom"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  assert.ok(cases.some((scenario) => scenario.keys.includes("modeValidate")))
  assert.ok(cases.some((scenario) => scenario.keys.includes("structure")))
})

test("JSON структуры формы проверяет типы секций и поля", () => {
  const parsed = parseFormStructure('[{"fields":[{"typeComponent":"Input","name":"email","rules":{"required":true}}]}]')
  assert.equal(parsed[0].fields[0].name, "email")
  for (const raw of ["null", "{}", '[{"fields":[]},{"fields":[{"name":"x"}]}]'])
    assert.throws(() => parseFormStructure(raw))
})
