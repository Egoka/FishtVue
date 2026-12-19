import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseSwitchClasses } from "../../playground/shared/testing/switch.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый prop Switch имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Карта классов принимает только публичные ключи со строковыми значениями", () => {
  assert.deepEqual(parseSwitchClasses('{"control":"ring-2","label":"font-semibold"}'), {
    control: "ring-2",
    label: "font-semibold"
  })
  assert.deepEqual(parseSwitchClasses('{"root":"rounded-xl","help":"text-xs"}'), {
    root: "rounded-xl",
    help: "text-xs"
  })
  for (const raw of ["null", "[]", '{"unknown":"block"}', '{"control":true}'])
    assert.throws(() => parseSwitchClasses(raw))
})
