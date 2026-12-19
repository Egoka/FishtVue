import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses } from "../../playground/shared/testing/dialog.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый Dialog prop имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 15)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Сочетания проверяют модель, закрытие, Teleport, слоты, доступность и focus management", () => {
  for (const id of [
    "confirmation",
    "edge-sheet",
    "backdrop-locked",
    "teleport-target",
    "accessible-name",
    "scoped-slots"
  ])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  const labelledBy = cases.find(({ id }) => id === "ariaLabelledby")
  const ariaLabel = cases.find(({ id }) => id === "ariaLabel")
  assert.equal(labelledBy.initial.ariaLabel, undefined)
  assert.equal(ariaLabel.initial.ariaLabelledby, undefined)
})

test("Редактор classes принимает публичные ключи и отклоняет неверную структуру", () => {
  assert.deepEqual(parseClasses('{"root":"ring-2","content":["rounded-xl"],"close":"text-rose-600"}'), {
    root: "ring-2",
    content: ["rounded-xl"],
    close: "text-rose-600"
  })
  for (const raw of ["null", "[]", '"text"', "12", '{"unknown":"block"}', '{"root":2}'])
    assert.throws(() => parseClasses(raw))
})
