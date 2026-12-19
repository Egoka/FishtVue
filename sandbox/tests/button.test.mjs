import assert from "node:assert/strict"
import { test } from "node:test"
import { chapters, groups, parseButtonClasses } from "../../playground/shared/testing/button.ts"

const cases = chapters.flatMap((chapter) => chapter.items)
const keys = Object.values(groups).flat()

test("Каждый prop Button имеет отдельный сценарий и доступен в свободной проверке", () => {
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length)
  assert.deepEqual(cases.at(-1).keys, keys)
  for (const key of keys)
    assert.ok(
      cases.some((scenario) => scenario.id === key && scenario.keys.length === 1 && scenario.keys[0] === key),
      key
    )
})

test("Комбинации охватывают icon, состояния, слоты, корневой элемент и события", () => {
  for (const id of ["icon-accessible", "loading-disabled", "slots", "polymorphic", "form-actions"])
    assert.ok(
      cases.some((scenario) => scenario.id === id),
      id
    )
  assert.ok(cases.find((scenario) => scenario.id === "form-actions").samples.some((sample) => sample.type === "reset"))
})

test("Карта классов ограничена публичными ключами Button", () => {
  assert.deepEqual(parseButtonClasses('{"icon":"text-emerald-700","loading":"opacity-80"}'), {
    icon: "text-emerald-700",
    loading: "opacity-80"
  })
  for (const raw of ["null", "[]", '{"root":"shadow-md"}', '{"icon":false}'])
    assert.throws(() => parseButtonClasses(raw))
})
