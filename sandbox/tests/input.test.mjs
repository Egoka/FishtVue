import { test } from "node:test"
import assert from "node:assert/strict"
import { scenarios, groups, parseObjectProp, formatValue } from "../../playground/shared/testing/input.ts"

import { matches } from "../../playground/shared/testing/scenarios.ts"

test("Уникальные якоря, все группы в свободной проверке и каждый prop отдельно", () => {
  const ids = scenarios.map((s) => s.id)
  assert.equal(new Set(ids).size, ids.length)
  const controls = Object.values(groups).flat()
  assert.deepEqual(scenarios.at(-1).keys, controls)
  for (const key of controls) {
    assert.ok(
      scenarios.some((s) => s.keys.length === 1 && s.keys[0] === key),
      key
    )
    assert.ok(matches(scenarios.at(-1), key.toUpperCase()))
  }
})

test("Различимы пустые, числовые и строковые значения", () => {
  const values = [null, undefined, "", 0, "0", " "]
  assert.equal(new Set(values.map(formatValue)).size, values.length)
})

test("Невалидная маска или карта классов не попадает в Input", () => {
  for (const input of ["[", "null", "{}", '[{"mask":[-1]}]', '[{"mask":[3],"codeCountry":7,"codeCity":["("]}]'])
    assert.throws(() => parseObjectProp("phoneFormats", input))
  for (const input of ["[]", '{"control":false}', '{"unknown":"test"}'])
    assert.throws(() => parseObjectProp("classes", input))
  for (const key of ["phoneFormats", "classes"]) {
    const value = scenarios.find((s) => s.id === key).initial[key]
    assert.deepEqual(parseObjectProp(key, JSON.stringify(value)), value)
  }
})
