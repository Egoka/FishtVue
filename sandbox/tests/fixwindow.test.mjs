import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseClasses } from "../../playground/shared/testing/fixwindow.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый FixWindow prop имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(keys.length, 25)
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1),
      key
    )
})

test("Сочетания проверяют hover, границы, курсор, focus trap, Teleport и управляемую модель", () => {
  for (const id of ["hover-tooltip", "edge-flip", "cursor-menu", "focus-popover", "scroll-teleport", "controlled"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  assert.ok(cases.some((scenario) => scenario.initial.byCursor && scenario.initial.eventOpen === "contextmenu"))
  assert.ok(cases.some((scenario) => scenario.initial.focusTrap && scenario.initial.returnFocus))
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
