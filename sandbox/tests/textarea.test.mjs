import assert from "node:assert/strict"
import { test } from "node:test"
import {
  chapters,
  groups,
  formatTextareaValue,
  parseTextareaClasses
} from "../../playground/shared/testing/textarea.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый prop Textarea имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Карта классов принимает только публичные ключи со строковыми значениями", () => {
  assert.deepEqual(parseTextareaClasses('{"control":"min-h-32","base":"rounded-xl"}'), {
    control: "min-h-32",
    base: "rounded-xl"
  })
  assert.deepEqual(parseTextareaClasses('{"root":"shadow-md","animation":""}'), {
    root: "shadow-md",
    animation: ""
  })
  for (const raw of ["null", "[]", '{"unknown":"block"}', '{"control":false}'])
    assert.throws(() => parseTextareaClasses(raw))
})

test("Пустые, null и undefined значения модели отображаются различимо", () => {
  const values = ["", " ", "0", "строка\nв две строки", null, undefined]
  assert.equal(new Set(values.map(formatTextareaValue)).size, values.length)
  assert.equal(formatTextareaValue(null), "null")
  assert.equal(formatTextareaValue(undefined), "undefined")
})
