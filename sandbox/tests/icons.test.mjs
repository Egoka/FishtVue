import assert from "node:assert/strict"
import { test } from "node:test"
import {
  chapters,
  groups,
  heroIcons,
  iconifyExamples,
  parseClasses,
  parseStyle
} from "../../playground/shared/testing/icons.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("У каждого Icons prop есть отдельный сценарий и все props доступны в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(chapters.at(-1).items[0].keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сценарии покрывают outline/solid, label, размеры, Iconify и суффикс style", () => {
  for (const id of ["variant-comparison", "semantic-label", "sizing-color", "iconify"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  assert.ok(heroIcons.includes("check"))
  assert.ok(iconifyExamples.includes("mdi:home"))
  assert.ok(cases.some((scenario) => scenario.samples.some((sample) => sample.type === "heroicons:camera-solid")))
})

test("Редакторы classes и style принимают объекты и отклоняют неверные значения", () => {
  assert.deepEqual(parseClasses('{"root":"h-8 w-8","icon":"drop-shadow-sm"}'), {
    root: "h-8 w-8",
    icon: "drop-shadow-sm"
  })
  assert.deepEqual(parseStyle('{"color":"#2563eb","transform":"rotate(10deg)"}'), {
    color: "#2563eb",
    transform: "rotate(10deg)"
  })
  for (const raw of ["null", "[]", '{"unknown":"x"}', '{"icon":2}']) assert.throws(() => parseClasses(raw))
  for (const raw of ["null", "[]", '{"color":false}']) assert.throws(() => parseStyle(raw))
})
