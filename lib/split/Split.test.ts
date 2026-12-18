import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { mount } from "@vue/test-utils"
import { createSSRApp, h, nextTick, type App } from "vue"
import { renderToString } from "vue/server-renderer"
import FishtVue from "fishtvue/config"
import Split from "fishtvue/split/Split.vue"
import { SplitOption, SplitProps } from "fishtvue/split/Split"

describe("Split Component", () => {
  beforeEach(() => {
    // isolation: cursor-классы больше не должны попадать на body, persistence — на localStorage,
    // а unstyled-leak через window.FishtVue не должен утекать между тестами (см. test-isolation memory)
    document.body.className = ""
    localStorage.clear()
    delete (window as any).FishtVue
  })

  // защищаем соседние test-файлы от unstyled-leak, выставленного тестом unstyled:true
  afterAll(() => {
    delete (window as any).FishtVue
  })

  describe("Without Library Initialization", () => {
    it("renders panels based on the `panels` prop", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        }
      })

      const panels = wrapper.findAll("[data-split-item]")
      expect(panels).toHaveLength(2)
      expect(panels[0].attributes("data-name")).toBe("panel1")
      expect(panels[1].attributes("data-name")).toBe("panel2")
    })

    it("emits `updated-size-panel` when a panel is resized", async () => {
      ;(window as any).innerWidth = 1920
      ;(window as any).innerHeight = 1080
      const container = document.createElement("div")
      container.style.width = "100px"
      container.style.height = "100px"
      container.style.padding = "100px"
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        },
        slots: {
          panel1: '<div class="slot-content">Slot panel1</div>',
          panel2: '<div class="slot-content">Slot panel2</div>'
        },
        attachTo: container
      })

      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      expect(wrapper.emitted("start-resize-panel")?.[0][1]).toBe("panel1")
      await separator.trigger("pointermove", { clientX: 100 })
      expect(wrapper.emitted("move-resize-panel")?.[0][1]).toBe("panel1")
      await separator.trigger("pointerout")
      expect(wrapper.emitted("out-resize-panel")?.[0][1]).toBe("panel1")
      await separator.trigger("pointerup")
      expect(wrapper.emitted("stop-resize-panel")?.[0][1]).toBe("panel1")

      expect(wrapper.emitted()).toHaveProperty("updated-size-panel")
      expect(wrapper.emitted("updated-size-panel")?.[0]).toEqual([100, "panel1"])
    })

    it("renders slots for each panel", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        },
        slots: {
          panel1: "<div>Panel 1 Content</div>",
          panel2: "<div>Panel 2 Content</div>"
        }
      })

      expect(wrapper.html()).toContain("Panel 1 Content")
      expect(wrapper.html()).toContain("Panel 2 Content")
    })

    it("updates `sizePanels` when panels prop changes", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        }
      })

      await wrapper.setProps({
        panels: [
          { name: "panel1", size: 75 },
          { name: "panel2", size: 25 }
        ]
      })

      const panel1 = wrapper.find('[data-name="panel1"]')
      expect(panel1.attributes("data-size")).toBe("75")

      const panel2 = wrapper.find('[data-name="panel2"]')
      expect(panel2.attributes("data-size")).toBe("25")
    })

    it("applies `orientation` prop correctly", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [{ name: "panel1", size: 50 }],
          orientation: "vertical"
        }
      })

      expect(wrapper.attributes("data-orientation")).toBe("vertical")
    })

    it("handles `separatorType` prop", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [{ name: "panel1" }, { name: "panel2" }],
          separatorType: "hexagon"
        }
      })

      const separator = wrapper.find("[data-split-separator-icon]")
      expect(separator.exists()).toBe(true)
    })
  })

  // ---ISSUE 1 — drag overlay вместо document.body.classList--------------
  describe("Issue 1 — drag overlay (no document.body mutation)", () => {
    const mountAttached = () => {
      const container = document.createElement("div")
      container.style.width = "200px"
      container.style.height = "200px"
      document.body.appendChild(container)
      return mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        },
        attachTo: container
      })
    }

    it("renders a full-screen drag overlay only while resizing", async () => {
      const wrapper = mountAttached()
      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(false)

      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      const overlay = wrapper.find("[data-split-drag-overlay]")
      expect(overlay.exists()).toBe(true)
      expect(overlay.attributes("class")).toContain("cursor-col-resize")

      await separator.trigger("pointerup")
      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(false)
    })

    it("never mutates document.body.classList with cursor classes", async () => {
      const wrapper = mountAttached()
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      await separator.trigger("pointermove", { clientX: 80 })
      const hasCursorClassDuringDrag = Array.from(document.body.classList).some((c) => c.startsWith("cursor-"))
      await separator.trigger("pointerup")
      const hasCursorClassAfterDrag = Array.from(document.body.classList).some((c) => c.startsWith("cursor-"))

      expect(hasCursorClassDuringDrag).toBe(false)
      expect(hasCursorClassAfterDrag).toBe(false)
    })
  })

  // ---REGRESSION — drag teardown при release вне компонента----------------
  // Overlay (cursor-*-resize, fixed inset-0) гасится только когда isStartResize → false,
  // а это делает stopResizePanel. Раньше он висел исключительно на separator @pointerup:
  // если курсор уходил за пределы компонента и кнопку отпускали там, separator-событие
  // не приходило, overlay залипал и курсор-resize блокировал весь сайт.
  describe("drag teardown on pointerup outside the component", () => {
    const mountAttached = () => {
      const container = document.createElement("div")
      container.style.width = "200px"
      container.style.height = "200px"
      document.body.appendChild(container)
      return mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        },
        attachTo: container
      })
    }

    it("removes the drag overlay when the pointer is released outside the separator (window pointerup)", async () => {
      const wrapper = mountAttached()
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(true)

      // курсор ушёл за пределы компонента — separator @pointerup не сработает,
      // приходит только window-level pointerup (safety-net должен завершить drag).
      window.dispatchEvent(new Event("pointerup"))
      await wrapper.vm.$nextTick()

      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(false)
      expect(wrapper.emitted("stop-resize-panel")).toHaveLength(1)
    })

    it("ends drag on a window pointercancel fired outside the separator", async () => {
      const wrapper = mountAttached()
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(true)

      window.dispatchEvent(new Event("pointercancel"))
      await wrapper.vm.$nextTick()

      expect(wrapper.find("[data-split-drag-overlay]").exists()).toBe(false)
    })

    it("does not emit a second stop-resize-panel on a stray window pointerup after drag ended", async () => {
      const wrapper = mountAttached()
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("pointerdown")
      await separator.trigger("pointerup")
      expect(wrapper.emitted("stop-resize-panel")).toHaveLength(1)

      // safety-net снят на stop — посторонний window pointerup не должен доэмитить stop
      window.dispatchEvent(new Event("pointerup"))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted("stop-resize-panel")).toHaveLength(1)
    })
  })

  // ---ISSUE 4 — ARIA separator-------------------------------------------
  describe("Issue 4 — ARIA on resize handle", () => {
    it("exposes aria-orientation matching orientation", () => {
      const horizontal = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "horizontal"
        }
      })
      expect(horizontal.find("[data-split-separator]").attributes("aria-orientation")).toBe("horizontal")

      const vertical = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "vertical"
        }
      })
      expect(vertical.find("[data-split-separator]").attributes("aria-orientation")).toBe("vertical")
    })

    it("links the handle to the panel it controls via aria-controls / id", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      const separator = wrapper.find("[data-split-separator]")
      const controls = separator.attributes("aria-controls")
      expect(controls).toBeTruthy()
      const panelBody = wrapper.find('[data-name="a"]')
      expect(panelBody.attributes("id")).toBe(controls)
    })

    it("keeps aria-valuenow/min/max on the handle", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, minSize: 10, maxSize: 90 },
            { name: "b", size: 50 }
          ]
        }
      })
      const separator = wrapper.find("[data-split-separator]")
      expect(separator.attributes("aria-valuenow")).toBe("50")
      expect(separator.attributes("aria-valuemin")).toBe("10")
      expect(separator.attributes("aria-valuemax")).toBe("90")
    })

    it("marks a disabled separator with aria-disabled", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, disabled: true },
            { name: "b", size: 50 }
          ]
        }
      })
      const disabled = wrapper.find("[data-split-separator-disabled]")
      expect(disabled.exists()).toBe(true)
      expect(disabled.attributes("aria-disabled")).toBe("true")
      expect(disabled.attributes("role")).toBe("separator")
    })
  })

  // ---ISSUE 5 — keyboard resize-----------------------------------------
  describe("Issue 5 — keyboard resize", () => {
    it("grows the panel on ArrowRight and shrinks on ArrowLeft (horizontal)", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "horizontal"
        }
      })
      const separator = wrapper.find("[data-split-separator]")

      await separator.trigger("keydown", { key: "ArrowRight" })
      expect((wrapper.vm as any).sizePanels.a).toBe(60)
      expect((wrapper.vm as any).sizePanels.b).toBe(40)
      expect(wrapper.emitted("updated-size-panel")?.at(-1)).toEqual([60, "a"])

      await separator.trigger("keydown", { key: "ArrowLeft" })
      expect((wrapper.vm as any).sizePanels.a).toBe(50)
      expect((wrapper.vm as any).sizePanels.b).toBe(50)
    })

    it("uses a larger step with Shift", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      await wrapper.find("[data-split-separator]").trigger("keydown", { key: "ArrowRight", shiftKey: true })
      expect((wrapper.vm as any).sizePanels.a).toBe(100)
      expect((wrapper.vm as any).sizePanels.b).toBe(0)
    })

    it("respects min/max constraints", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, maxSize: 55 },
            { name: "b", size: 50, minSize: 30 }
          ]
        }
      })
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("keydown", { key: "ArrowRight", shiftKey: true })
      // a clamped to maxSize 55, b clamped to minSize 30 → выигрывает наименьший допустимый сдвиг (5)
      expect((wrapper.vm as any).sizePanels.a).toBe(55)
      expect((wrapper.vm as any).sizePanels.b).toBe(45)
    })

    it("maps ArrowUp/ArrowDown for vertical orientation", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "vertical"
        }
      })
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("keydown", { key: "ArrowDown" })
      expect((wrapper.vm as any).sizePanels.a).toBe(60)
      await separator.trigger("keydown", { key: "ArrowUp" })
      expect((wrapper.vm as any).sizePanels.a).toBe(50)
    })

    it("Home/End move to the extremes", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, minSize: 20, maxSize: 80 },
            { name: "b", size: 50 }
          ]
        }
      })
      const separator = wrapper.find("[data-split-separator]")
      await separator.trigger("keydown", { key: "End" })
      expect((wrapper.vm as any).sizePanels.a).toBe(80)
      await separator.trigger("keydown", { key: "Home" })
      expect((wrapper.vm as any).sizePanels.a).toBe(20)
    })

    it("ignores keyboard resize when neighbour is disabled", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50, disabled: true }
          ]
        }
      })
      // separator между a и b отрисован как disabled — интерактивного нет
      expect(wrapper.find("[data-split-separator]").exists()).toBe(false)
    })
  })

  // ---ISSUE 6 — persistence через localStorage--------------------------
  describe("Issue 6 — localStorage persistence", () => {
    it("saves sizes under fv-split-<autoSaveName> after a keyboard resize", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          autoSaveName: "layout"
        }
      })
      await wrapper.find("[data-split-separator]").trigger("keydown", { key: "ArrowRight" })

      const raw = localStorage.getItem("fv-split-layout")
      expect(raw).toBeTruthy()
      expect(JSON.parse(raw as string)).toMatchObject({ a: 60, b: 40 })
    })

    it("restores sizes from localStorage on mount (overrides panel.size)", () => {
      localStorage.setItem("fv-split-layout", JSON.stringify({ a: 70, b: 30 }))
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          autoSaveName: "layout"
        }
      })
      expect((wrapper.vm as any).sizePanels.a).toBe(70)
      expect((wrapper.vm as any).sizePanels.b).toBe(30)
    })

    it("clamps restored sizes to min/max", () => {
      localStorage.setItem("fv-split-layout", JSON.stringify({ a: 999, b: 1 }))
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, maxSize: 80 },
            { name: "b", size: 50, minSize: 20 }
          ],
          autoSaveName: "layout"
        }
      })
      expect((wrapper.vm as any).sizePanels.a).toBe(80)
      expect((wrapper.vm as any).sizePanels.b).toBe(20)
    })

    it("does nothing without autoSaveName", async () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      await wrapper.find("[data-split-separator]").trigger("keydown", { key: "ArrowRight" })
      expect(localStorage.length).toBe(0)
    })

    it("ignores malformed stored data", () => {
      localStorage.setItem("fv-split-layout", "{ not json")
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          autoSaveName: "layout"
        }
      })
      expect((wrapper.vm as any).sizePanels.a).toBe(50)
    })
  })

  // ---ISSUE 3 / 8 — unstyled + motion-safe------------------------------
  describe("Issue 3 / 8 — unstyled & reduced-motion", () => {
    it("respects unstyled: true via Component.setStyle guard", () => {
      const app = {
        install(app: any) {
          app.use(FishtVue, { unstyled: true })
        }
      }
      const wrapper = mount(Split, {
        global: { plugins: [app as any] },
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      expect((wrapper.vm as any).classBase).toBe("fv")
    })

    it("wraps root transition in motion-safe:", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      expect((wrapper.vm as any).classBase).toContain("motion-safe:transition-all")
      expect((wrapper.vm as any).classBase).not.toContain(" transition-all")
    })
  })

  // ---boundary----------------------------------------------------------
  describe("Boundary cases", () => {
    it("renders with pixels units + vertical orientation", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 200, minSize: 100 },
            { name: "b", size: 300 }
          ],
          units: "pixels",
          orientation: "vertical"
        }
      })
      expect(wrapper.attributes("data-units")).toBe("pixels")
      expect(wrapper.attributes("data-orientation")).toBe("vertical")
    })

    it("excludes hidden panels from the rendered output", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, hidden: true },
            { name: "b", size: 50 }
          ]
        }
      })
      expect(wrapper.findAll("[data-split-item]")).toHaveLength(1)
      expect(wrapper.find('[data-name="b"]').exists()).toBe(true)
    })

    // регрессия: pixels-панель без явного size должна получать положительный default
    // из offsetWidth контейнера (в onMounted, не в setup где resizableGroup ещё undefined)
    it("computes a positive pixel default size for panels without explicit size", () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth")
      Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 800 })
      try {
        const wrapper = mount(Split, {
          props: {
            panels: [{ name: "menu", size: 75, minSize: 75, maxSize: 200 }, { name: "main" }],
            units: "pixels",
            orientation: "horizontal"
          }
        })
        const vm = wrapper.vm as any
        expect(vm.sizePanels.menu).toBe(75)
        expect(vm.sizePanels.main).toBeGreaterThan(0) // (800 - 75) / 1 = 725, не отрицательное
      } finally {
        if (proto) Object.defineProperty(HTMLElement.prototype, "offsetWidth", proto)
        else delete (HTMLElement.prototype as any).offsetWidth
      }
    })
  })

  // ---ISSUE 2 — coverage geometry-dependent branches (mocked layout)----
  describe("Resize math & pixel recalc (mocked geometry)", () => {
    const setRect = (el: Element, rect: Partial<DOMRect>) => {
      ;(el as any).getBoundingClientRect = () => ({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        toJSON() {},
        ...rect
      })
    }
    const setOffset = (el: Element, prop: "offsetWidth" | "offsetHeight", value: number) => {
      Object.defineProperty(el, prop, { configurable: true, get: () => value })
    }

    it("redistributes sizes on a horizontal pointer drag with min/max", async () => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 40, minSize: 10, maxSize: 60 },
            { name: "b", size: 30 },
            { name: "c", size: 30, minSize: 10 }
          ],
          orientation: "horizontal"
        },
        attachTo: container
      })
      setRect(wrapper.element, { x: 0, width: 1000 })
      setRect(wrapper.find('[data-name="a"]').element, { x: 0, width: 400 })

      const sep = wrapper.findAll("[data-split-separator]")[0]
      await sep.trigger("pointerdown")
      await sep.trigger("pointermove", { clientX: 500 }) // тянем вправо
      await sep.trigger("pointermove", { clientX: 200 }) // и влево
      await sep.trigger("pointerup")

      const vm = wrapper.vm as any
      expect(vm.sizePanels.a).toBeGreaterThanOrEqual(10)
      expect(vm.sizePanels.a).toBeLessThanOrEqual(60)
      expect(wrapper.emitted("updated-panels")).toBeTruthy()
    })

    it("drives the vertical drag branch (clientY / row cursor)", async () => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "vertical"
        },
        attachTo: container
      })
      setRect(wrapper.element, { y: 0, height: 1000 })
      setRect(wrapper.find('[data-name="a"]').element, { y: 0, height: 500 })

      const sep = wrapper.find("[data-split-separator]")
      await sep.trigger("pointerdown")
      await sep.trigger("pointermove", { clientY: 600 })
      await sep.trigger("pointerup")

      expect(wrapper.emitted("updated-panels")).toBeTruthy()
    })

    it("recalculates pixel sizes proportionally when the container grows then shrinks", () => {
      const original = globalThis.ResizeObserver
      let cb: () => void = () => {}
      ;(globalThis as any).ResizeObserver = class {
        constructor(c: any) {
          cb = c
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      }
      try {
        const container = document.createElement("div")
        document.body.appendChild(container)
        const wrapper = mount(Split, {
          props: {
            panels: [
              { name: "a", size: 100, maxSize: 150 },
              { name: "b", size: 100, minSize: 50 }
            ],
            units: "pixels",
            orientation: "horizontal"
          },
          attachTo: container
        })
        const vm = wrapper.vm as any

        setOffset(wrapper.element, "offsetWidth", 200)
        cb() // фиксируем previousContainerSize = 200
        setOffset(wrapper.element, "offsetWidth", 400)
        cb() // рост контейнера → пропорциональный пересчёт + clamp maxSize
        expect(vm.sizePanels.a).toBeLessThanOrEqual(150)
        expect(vm.sizePanels.a + vm.sizePanels.b).toBeGreaterThan(200)

        setOffset(wrapper.element, "offsetWidth", 250)
        cb() // сжатие контейнера → decrease-ветка + clamp minSize
        expect(vm.sizePanels.b).toBeGreaterThanOrEqual(50)
      } finally {
        ;(globalThis as any).ResizeObserver = original
      }
    })
  })

  // ---G34 — root element expose-----------------------------------------
  describe("G34 — root element expose", () => {
    it("exposes the root group element and a focus() method that focuses the first handle", () => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        },
        attachTo: container
      })
      const vm = wrapper.vm as any
      // корневой DOM-узел доступен наружу
      expect(vm.resizableGroup).toBe(wrapper.element)
      expect(typeof vm.focus).toBe("function")
      // focus() переводит фокус на первый resize handle (separator tabindex=0)
      vm.focus()
      expect(document.activeElement).toBe(wrapper.find("[data-split-separator]").element)
    })
  })

  // ---F31 — RTL---------------------------------------------------------
  describe("F31 — RTL (logical direction)", () => {
    const mockRtl = (el: Element) => {
      const orig = window.getComputedStyle
      ;(window as any).getComputedStyle = (target: Element, pseudo?: string) =>
        target === el ? ({ direction: "rtl" } as any) : orig(target, pseudo as any)
      return () => {
        ;(window as any).getComputedStyle = orig
      }
    }
    const setRect = (el: Element, rect: Partial<DOMRect>) => {
      ;(el as any).getBoundingClientRect = () => ({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        toJSON() {},
        ...rect
      })
    }

    it("inverts keyboard arrows under dir=rtl (horizontal)", async () => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "horizontal"
        },
        attachTo: container
      })
      const restore = mockRtl(wrapper.element)
      try {
        const separator = wrapper.find("[data-split-separator]")
        // RTL: ведущая панель "a" находится справа → ArrowLeft её увеличивает
        await separator.trigger("keydown", { key: "ArrowLeft" })
        expect((wrapper.vm as any).sizePanels.a).toBe(60)
        expect((wrapper.vm as any).sizePanels.b).toBe(40)
        // ArrowRight возвращает обратно
        await separator.trigger("keydown", { key: "ArrowRight" })
        expect((wrapper.vm as any).sizePanels.a).toBe(50)
      } finally {
        restore()
      }
    })

    it("uses the left edge for horizontal pointer math under dir=rtl", async () => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          orientation: "horizontal"
        },
        attachTo: container
      })
      setRect(wrapper.element, { x: 0, width: 1000 })
      // в RTL панель "a" визуально справа: x=600, ширина 400
      setRect(wrapper.find('[data-name="a"]').element, { x: 600, width: 400 })
      const restore = mockRtl(wrapper.element)
      try {
        const sep = wrapper.find("[data-split-separator]")
        await sep.trigger("pointerdown")
        // указатель левее левого края панели "a" (600) → в RTL панель растёт
        await sep.trigger("pointermove", { clientX: 500 })
        await sep.trigger("pointerup")
        const vm = wrapper.vm as any
        expect(vm.sizePanels.a).toBeGreaterThan(50)
        expect(wrapper.emitted("updated-panels")).toBeTruthy()
      } finally {
        restore()
      }
    })
  })

  // ---B10 — resize-handle colors (forced-colors + theme token)----------
  describe("B10 — resize-handle colors", () => {
    it("keeps the separator visible in forced-colors (high-contrast) mode", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      expect(wrapper.find("[data-split-separator]").attributes("class")).toContain("forced-colors:outline")
    })

    it("routes the strip grip through the preset-aware theme-* token", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          separatorType: "strip"
        }
      })
      const grip = wrapper.find("[data-split-separator-strip] div")
      expect(grip.attributes("class")).toContain("bg-theme-")
      expect(grip.attributes("class")).not.toContain("bg-neutral-")
    })

    it("routes the hexagon grip through the theme-* token", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ],
          separatorType: "hexagon"
        }
      })
      expect(wrapper.find("[data-split-separator-icon] svg").attributes("class")).toContain("bg-theme-")
    })
  })

  // ---B10 (Wave 9 residual) — divider structural color: gray-* → surface-*----
  describe("Theming — semantic surface tokens on the divider line, not hardcoded gray-* (B10)", () => {
    it("uses surface-* background classes on the separator divider, not gray-*", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50 },
            { name: "b", size: 50 }
          ]
        }
      })
      const cls = wrapper.find("[data-split-separator]").attributes("class") ?? ""
      expect(cls).toContain("bg-surface-200")
      expect(cls).toContain("dark:bg-surface-800")
      expect(cls).not.toContain("bg-gray-200")
      expect(cls).not.toContain("dark:bg-gray-800")
    })

    it("uses surface-* on the disabled separator divider too, not gray-*", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, disabled: true },
            { name: "b", size: 50 }
          ]
        }
      })
      const cls = wrapper.find("[data-split-separator-disabled]").attributes("class") ?? ""
      expect(cls).toContain("bg-surface-200")
      expect(cls).toContain("dark:bg-surface-800")
      expect(cls).not.toContain("bg-gray-200")
      expect(cls).not.toContain("dark:bg-gray-800")
    })
  })

  describe("With Library Initialization", () => {
    const createAppWithFishtVue = (options: SplitOption = {}) => ({
      install(app: any) {
        app.use(FishtVue, {
          componentsOptions: {
            Split: options
          }
        })
      }
    })

    // Test with global options from library
    it("applies default options from library", () => {
      const app = createAppWithFishtVue({
        separatorType: "hexagon",
        separatorFade: false,
        class: "classSplitOption",
        classes: {
          panel: "classesPanel"
        }
      })

      const wrapper = mount(Split, {
        global: { plugins: [app] },
        props: {
          panels: [{ name: "panel1" }, { name: "panel2" }]
        }
      })

      const selectedItems = wrapper.findAll("[data-split-item]")
      expect(selectedItems).toHaveLength(2)
      expect(wrapper.vm.separatorType).toBe("hexagon")
      expect(wrapper.vm.separatorFade).toBe(false)
      expect(wrapper.vm.classBase).toContain("classSplitOption")
      expect(selectedItems[0].attributes("class")).toContain("classesPanel")
    })
  })

  // ---1.0.0 — контракт props--------------------------------------------
  describe("Props contract 1.0.0", () => {
    const twoPanels = [
      { name: "a", size: 50 },
      { name: "b", size: 50 }
    ]

    const createAppWithFishtVue = (options: SplitOption = {}) => ({
      install(app: any) {
        app.use(FishtVue, { componentsOptions: { Split: options } })
      }
    })

    it("объявляет ровно новый набор props (снятые — отсутствуют)", () => {
      const wrapper = mount(Split, { props: { panels: twoPanels } })
      expect(wrapper.props()).toEqual({
        autoSaveName: undefined,
        units: undefined,
        panels: twoPanels,
        orientation: undefined,
        separatorType: undefined,
        separatorFade: undefined,
        class: undefined,
        classes: undefined
      })
    })

    it("`class` садится только на корень `[data-split]`", () => {
      const wrapper = mount(Split, { props: { panels: twoPanels, class: "probe-root" } })
      expect(wrapper.find("[data-split]").attributes("class")).toContain("probe-root")
      for (const selector of ["[data-split-item]", "[data-split-separator]", "[data-split-separator-icon]"]) {
        expect(wrapper.find(selector).attributes("class") ?? "").not.toContain("probe-root")
      }
    })

    it.each([
      ["root", "[data-split]"],
      ["panel", "[data-split-item]"],
      ["separator", "[data-split-separator]"],
      ["separatorIcon", "[data-split-separator-icon]"],
      ["overlay", "[data-split-drag-overlay]"]
    ])("classes.%s → %s", async (key, selector) => {
      const container = document.createElement("div")
      document.body.appendChild(container)
      const wrapper = mount(Split, {
        attachTo: container,
        props: { panels: twoPanels, classes: { [key]: "probe-key" } as any }
      })
      // overlay рендерится только во время drag
      if (key === "overlay") await wrapper.find("[data-split-separator]").trigger("pointerdown")
      expect(wrapper.find(selector).attributes("class")).toContain("probe-key")
      wrapper.unmount()
      container.remove()
    })

    it("`classes.separator` доезжает и до неактивного разделителя", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, disabled: true },
            { name: "b", size: 50 }
          ],
          classes: { separator: "probe-sep" }
        }
      })
      expect(wrapper.find("[data-split-separator-disabled]").attributes("class")).toContain("probe-sep")
    })

    it("props.classes перебивает options.classes по twMerge, неконфликтный класс options остаётся", () => {
      const app = createAppWithFishtVue({ classes: { panel: "p-2 italic" } })
      const wrapper = mount(Split, {
        global: { plugins: [app] },
        props: { panels: twoPanels, classes: { panel: "p-4" } }
      })
      const cls = wrapper.find("[data-split-item]").attributes("class") ?? ""
      expect(cls).toContain("p-4")
      expect(cls).not.toContain("p-2")
      expect(cls).toContain("italic")
    })

    it("`Panel.class` — самый частный потребитель, выигрывает у `classes.panel`", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "a", size: 50, class: "p-8" },
            { name: "b", size: 50 }
          ],
          classes: { panel: "p-2" }
        }
      })
      const cls = wrapper.find("[data-split-item]").attributes("class") ?? ""
      expect(cls).toContain("p-8")
      expect(cls).not.toContain("p-2")
    })

    it("карта классов реактивна — замена `props.classes` перерисовывает панель", async () => {
      const wrapper = mount(Split, {
        props: { panels: twoPanels, classes: { panel: "probe-one" } }
      })
      expect(wrapper.find("[data-split-item]").attributes("class")).toContain("probe-one")
      await wrapper.setProps({ classes: { panel: "probe-two" } })
      const cls = wrapper.find("[data-split-item]").attributes("class") ?? ""
      expect(cls).toContain("probe-two")
      expect(cls).not.toContain("probe-one")
    })

    it("unstyled сохраняет `class`/`classes`, но режет базу и `fishtvue-split`", () => {
      const app = {
        install(app: any) {
          app.use(FishtVue, { unstyled: true })
        }
      }
      const wrapper = mount(Split, {
        global: { plugins: [app as any] },
        props: { panels: twoPanels, class: "probe-root", classes: { panel: "probe-panel" } }
      })
      const root = wrapper.find("[data-split]").attributes("class") ?? ""
      const panel = wrapper.find("[data-split-item]").attributes("class") ?? ""
      expect(root).toContain("probe-root")
      expect(root).not.toContain("fishtvue-")
      expect(root).not.toContain("h-full")
      expect(panel).toContain("probe-panel")
      expect(panel).not.toContain("overflow-hidden")
    })

    // ---T2 — имена концептов------------------------------------------
    it("снятый `direction` уходит fallthrough-атрибутом и не влияет на раскладку", () => {
      const wrapper = mount(Split, {
        props: { panels: twoPanels, direction: "vertical" } as any
      })
      expect(wrapper.attributes("direction")).toBe("vertical")
      expect(wrapper.attributes("data-orientation")).toBe("horizontal")
    })

    // ---T3 — булевы---------------------------------------------------
    it("`separatorFade`: absent → undefined в props(), default `true`", () => {
      const wrapper = mount(Split, { props: { panels: twoPanels } })
      expect(wrapper.props().separatorFade).toBeUndefined()
      expect(wrapper.vm.separatorFade).toBe(true)
      // default = приглушать до hover
      expect(wrapper.find("[data-split-separator-icon]").attributes("class")).toContain("opacity-0")
    })

    it("`separatorFade: false` снимает приглушение (бывший `separatorNotHoverOpacity: true`)", () => {
      const wrapper = mount(Split, { props: { panels: twoPanels, separatorFade: false } })
      expect(wrapper.find("[data-split-separator-icon]").attributes("class")).not.toContain("opacity-0")
    })

    it("слой options достижим, prop перебивает option", () => {
      const app = createAppWithFishtVue({ separatorFade: false })
      const fromOptions = mount(Split, { global: { plugins: [app] }, props: { panels: twoPanels } })
      expect(fromOptions.vm.separatorFade).toBe(false)

      const fromProps = mount(Split, {
        global: { plugins: [app] },
        props: { panels: twoPanels, separatorFade: true }
      })
      expect(fromProps.vm.separatorFade).toBe(true)
    })

    // ---дефекты волны--------------------------------------------------
    it("база разделителя больше не замораживается на setup — `classes.separator` реактивен", async () => {
      const wrapper = mount(Split, { props: { panels: twoPanels } })
      expect(wrapper.find("[data-split-separator]").attributes("class") ?? "").not.toContain("probe-late")
      await wrapper.setProps({ classes: { separator: "probe-late" } })
      expect(wrapper.find("[data-split-separator]").attributes("class")).toContain("probe-late")
    })

    it("потребитель идёт после базы — `classes.root` выигрывает twMerge-конфликт с `h-full`", () => {
      const wrapper = mount(Split, { props: { panels: twoPanels, classes: { root: "h-1/2" } } })
      const cls = wrapper.vm.classBase as string
      expect(cls).toContain("h-1/2")
      expect(cls).not.toContain("h-full")
    })

    it("`class` побеждает `classes.root`, а тот — `options.class`", () => {
      const app = createAppWithFishtVue({ class: "p-1", classes: { root: "p-2" } })
      const wrapper = mount(Split, {
        global: { plugins: [app] },
        props: { panels: twoPanels, classes: { root: "p-3" }, class: "p-4" }
      })
      const cls = wrapper.vm.classBase as string
      expect(cls).toContain("p-4")
      for (const loser of ["p-1", "p-2", "p-3"]) expect(cls).not.toContain(loser)
    })
  })

  describe("Separator focus-ring — валидный theme-токен (uno-engine fail-closed regression)", () => {
    it("не использует несуществующий ring-ring (shadcn copy-paste)", () => {
      const wrapper = mount(Split, {
        props: {
          panels: [
            { name: "panel1", size: 50 },
            { name: "panel2", size: 50 }
          ]
        }
      })
      const cls = wrapper.find("[data-split-separator]").attributes("class") ?? ""
      expect(cls).not.toContain("ring-ring")
      expect(cls).toContain("focus-visible:ring-theme-600")
    })
  })

  // ---SSR → hydration---------------------------------------------------
  // Регрессия (Altera, fishtvue 1.0.1): сервер считал sizePanels в setup, клиент — только в onMounted,
  // поэтому первый client render при hydration давал `flex: 0 1 0px` против серверного `flex: 100 1 0px`.
  describe("SSR hydration — первый client render совпадает с серверной разметкой", () => {
    const hydrated: { app: App; container: HTMLElement }[] = []

    // props — фабрикой: `panels` computed нормализует объекты панелей in-place, а в реальном SSR у сервера
    // и клиента свои экземпляры props
    async function ssrThenHydrate(makeProps: () => SplitProps) {
      // isClient() смотрит на `window`: без него jsdom-«сервер» пошёл бы по клиентской ветке и баг не ловился
      vi.stubGlobal("window", undefined)
      let html: string
      try {
        html = await renderToString(createSSRApp({ render: () => h(Split, makeProps()) }))
      } finally {
        vi.unstubAllGlobals()
      }

      const container = document.createElement("div")
      container.innerHTML = html
      document.body.appendChild(container)

      const warnings: string[] = []
      const app = createSSRApp({ render: () => h(Split, makeProps()) })
      // hydration mismatch Vue сообщает через warn() → app.config.warnHandler; console.error
      // «Hydration completed but contains mismatches» логируется один раз на модуль — для isolate:false не годится
      app.config.warnHandler = (msg) => warnings.push(msg)
      app.mount(container)
      hydrated.push({ app, container })

      // после client patch jsdom сериализует style с завершающим `;` — нормализуем
      const panelStyles = () =>
        Array.from(container.querySelectorAll<HTMLElement>("[data-split-item]")).map((el) =>
          (el.getAttribute("style") ?? "").replace(/;\s*$/, "")
        )
      return { html, container, panelStyles, mismatches: warnings.filter((msg) => /hydration/i.test(msg)) }
    }

    afterEach(() => {
      hydrated.splice(0).forEach(({ app, container }) => {
        app.unmount()
        container.remove()
      })
    })

    it("percentages: одна видимая панель — `flex: 100 1 0px` на сервере и при hydration (кейс Altera)", async () => {
      const { html, panelStyles, mismatches } = await ssrThenHydrate(() => ({
        panels: [{ name: "list" }, { name: "details", hidden: true }]
      }))
      expect(html).toContain('style="flex: 100 1 0px"')
      expect(mismatches).toEqual([])
      expect(panelStyles()).toEqual(["flex: 100 1 0px"])
    })

    it("percentages: default size делится между панелями без size одинаково на обеих сторонах", async () => {
      const { html, panelStyles, mismatches } = await ssrThenHydrate(() => ({
        panels: [{ name: "a", size: 40 }, { name: "b" }, { name: "c" }]
      }))
      expect(html).toContain('style="flex: 40 1 0px"')
      expect(html).toContain('style="flex: 30 1 0px"')
      expect(mismatches).toEqual([])
      expect(panelStyles()).toEqual(["flex: 40 1 0px", "flex: 30 1 0px", "flex: 30 1 0px"])
    })

    it("percentages + autoSaveName: localStorage применяется после hydration, без mismatch", async () => {
      localStorage.setItem("fv-split-layout", JSON.stringify({ a: 70, b: 30 }))
      const { html, panelStyles, mismatches } = await ssrThenHydrate(() => ({
        panels: [
          { name: "a", size: 50 },
          { name: "b", size: 50 }
        ],
        autoSaveName: "layout"
      }))
      // сервер localStorage не видит — рендерит panel.size
      expect(html).toContain('style="flex: 50 1 0px"')
      expect(mismatches).toEqual([])
      await nextTick()
      expect(panelStyles()).toEqual(["flex: 70 1 0px", "flex: 30 1 0px"])
    })

    describe("pixels", () => {
      let offsetWidth: PropertyDescriptor | undefined
      beforeEach(() => {
        offsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth")
        Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 800 })
      })
      afterEach(() => {
        if (offsetWidth) Object.defineProperty(HTMLElement.prototype, "offsetWidth", offsetWidth)
        else delete (HTMLElement.prototype as any).offsetWidth
      })

      it("без ширины контейнера панели без size заполняют остаток (flex-grow) — одинаково на сервере и клиенте", async () => {
        const { html, mismatches } = await ssrThenHydrate(() => ({
          panels: [{ name: "menu", size: 75, minSize: 75, maxSize: 200 }, { name: "main" }],
          units: "pixels"
        }))
        expect(html).toContain('style="flex: 0 1 75px"')
        expect(html).toContain('style="flex: 1 1 0px"')
        expect(html).not.toMatch(/-\d+px|undefinedpx|NaN/)
        expect(mismatches).toEqual([])
      })

      it("после mount пересчитывает реальные px из ширины контейнера", async () => {
        const { panelStyles } = await ssrThenHydrate(() => ({
          panels: [{ name: "menu", size: 75, minSize: 75, maxSize: 200 }, { name: "main" }],
          units: "pixels"
        }))
        await nextTick()
        // (800 - 75) / 1 = 725
        expect(panelStyles()).toEqual(["flex: 0 1 75px", "flex: 0 1 725px"])
      })

      it("все панели с явным size — те же px на сервере и при hydration", async () => {
        const { html, panelStyles, mismatches } = await ssrThenHydrate(() => ({
          panels: [
            { name: "a", size: 200 },
            { name: "b", size: 300 }
          ],
          units: "pixels",
          orientation: "vertical"
        }))
        expect(html).toContain('style="flex: 0 1 200px"')
        expect(html).toContain('style="flex: 0 1 300px"')
        expect(mismatches).toEqual([])
        expect(panelStyles()).toEqual(["flex: 0 1 200px", "flex: 0 1 300px"])
      })
    })
  })
})
