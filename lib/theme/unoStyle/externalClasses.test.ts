import { expect, it, vi } from "vitest"
import { tailwind } from "./tailwind"

it("сохраняет внешние классы компонента, но сообщает о неверных значениях утилит", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const options = { selector: ".demo", darkSelector: "", allowExternalClasses: true }
  try {
    expect(tailwind("demo-external-marker", options)).toBeUndefined()
    expect(warn).not.toHaveBeenCalled()
    expect(tailwind("text-invalid-example", options)).toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(tailwind("text-sm", options)).toContain("font-size")
  } finally {
    warn.mockRestore()
  }
})
