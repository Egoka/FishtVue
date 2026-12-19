import { createSSRApp, h } from "vue"
import { renderToString } from "vue/server-renderer"
import { expect, it, vi } from "vitest"
import Icons from "./Icons.vue"
import { loadIcons } from "@iconify/vue"

vi.mock("@iconify/vue", () => ({
  Icon: {},
  loadIcons: vi.fn()
}))

it("рендерит локальные иконки и не обращается к CDN при SSR", async () => {
  const app = createSSRApp(() =>
    h("div", [h(Icons, { type: "Home" }), h(Icons, { type: "lucide:copy", label: "Копировать" })])
  )
  const html = await renderToString(app)
  expect(html).toContain("<svg")
  expect(html).toContain('aria-label="Копировать"')
  expect(loadIcons).not.toHaveBeenCalled()
})
