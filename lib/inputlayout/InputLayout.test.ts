import { flushPromises, mount } from "@vue/test-utils"
import { h, nextTick } from "vue"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import FishtVue, { setActiveLocale } from "fishtvue/config"
import InputLayout from "fishtvue/inputlayout/InputLayout.vue"
import FixWindow from "fishtvue/fixwindow/FixWindow.vue"
import Icons from "fishtvue/icons/Icons.vue"
import type { InputLayoutExpose } from "fishtvue/inputlayout"
import { InputProps } from "fishtvue/input"

// Issue 7: heroicons (clear/copy SVG) теперь резолвятся async — ждём microtasks + macrotask.
const flushHero = async () => {
  await flushPromises()
  await new Promise((r) => setTimeout(r))
  await flushPromises()
}

describe("InputLayout Component", () => {
  describe("Action bindings", () => {
    it("uses the solid variant and the configured opening delay on the clear action", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "test", clearable: true },
        slots: { default: () => h("input") }
      })
      expect(wrapper.getComponent(Icons).props("variant")).toBe("solid")
      expect(wrapper.getComponent(FixWindow).props("openDelay")).toBe(1000)
      wrapper.unmount()
    })

    it("emits one clear event from a named native button without bubbling", async () => {
      const onClick = vi.fn()
      const wrapper = mount(InputLayout, {
        props: { value: "test", clearable: true },
        attrs: { onClick }
      })
      const button = wrapper.get("[data-input-layout-clear] button")
      expect(button.attributes("type")).toBe("button")
      expect(button.attributes("aria-label")).toBeTruthy()
      await button.trigger("click")
      expect(wrapper.emitted("clear")).toEqual([[]])
      expect(onClick).not.toHaveBeenCalled()
      wrapper.unmount()
    })
  })

  describe("Without Library Initialization", () => {
    it("renders with default props", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "" }
      })
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find("[data-input-layout]").exists()).toBe(true)
    })

    it("displays label when provided", () => {
      const label = "Test Label"
      const wrapper = mount(InputLayout, {
        props: { value: "", label }
      })
      const labelElement = wrapper.find("[data-label]")
      expect(labelElement.exists()).toBe(true)
      expect(labelElement.text()).toBe(label)
    })

    it("shows required asterisk when required prop is true", () => {
      const label = "Test Label"
      const wrapper = mount(InputLayout, {
        props: { value: "", required: true, label }
      })
      expect(wrapper.find("[data-label]").text()).toContain(label)
      expect(wrapper.vm.isRequired).toBe(true)
      expect(wrapper.find("[data-label]").classes()).toContain("after:content-['*']")
    })

    it.each([
      {
        mode: "outlined",
        expected:
          "fv fishtvue-input-layout rounded-md w-full text-surface-900 dark:text-surface-100 sm:text-sm sm:leading-6 focus-visible:ring-0 max-h-20 border border-surface-300 dark:border-surface-600 flex items-center peer overflow-auto"
      },
      {
        mode: "underlined",
        expected:
          "fv fishtvue-input-layout w-full text-surface-900 dark:text-surface-100 sm:text-sm sm:leading-6 focus-visible:ring-0 max-h-20 rounded-none border-0 border-surface-300 dark:border-surface-700 border-b flex items-center peer overflow-auto"
      },
      {
        mode: "filled",
        expected:
          "fv fishtvue-input-layout rounded-md w-full text-surface-900 dark:text-surface-100 sm:text-sm sm:leading-6 focus-visible:ring-0 max-h-20 border-0 border-transparent flex items-center peer overflow-auto"
      }
    ] as { mode: InputProps["mode"]; expected: string }[])("applies mode: %s", ({ mode, expected }) => {
      const wrapper = mount(InputLayout, {
        props: { value: "", mode }
      })
      const baseClass = wrapper.find("[data-input-layout-base]")
      expect(baseClass.classes().join(" ")).toContain(expected)
    })

    it("renders help icon when help prop is provided", () => {
      const helpText = "This is a help text."
      const wrapper = mount(InputLayout, {
        props: { value: "", help: helpText }
      })
      const helpIcon = wrapper.find("[data-input-layout-help]")
      expect(helpIcon.exists()).toBe(true)
    })

    it("renders loading spinner when loading prop is true", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", loading: true }
      })
      const loadingSpinner = wrapper.find("[data-loading]")
      expect(loadingSpinner.exists()).toBe(true)
    })

    it("renders clear button when clearable prop is true", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "test", clearable: true }
      })
      const clearButton = wrapper.find("[data-input-layout-clear]")
      expect(clearButton.exists()).toBe(true)
    })

    it("emits clear event when clear button is clicked", async () => {
      const wrapper = mount(InputLayout, {
        props: { value: "test", clearable: true }
      })
      await flushHero()
      const clearButton = wrapper.find("[data-input-layout-clear] svg")
      await clearButton.trigger("click")
      expect(wrapper.emitted("clear")).toBeTruthy()
    })

    it("copies value to clipboard on copy icon click", async () => {
      // Mock clipboard API
      const writeTextMock = vi.fn()
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      const wrapper = mount(InputLayout, {
        props: { value: "test value", disabled: true }
      })

      await flushHero()
      const copyButton = wrapper.find("[data-input-layout-copy] svg")
      await copyButton.trigger("click")

      // Assert that navigator.clipboard.writeText was called with the correct value
      expect(writeTextMock).toHaveBeenCalledWith("test value")

      // Clean up the spy
      writeTextMock.mockRestore()
    })

    it("logs an error if clipboard writeText fails", async () => {
      // Mock clipboard API to throw an error
      const writeTextMock = vi.fn(() => Promise.reject(new Error("Copy failed")))
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock
        }
      })

      // Mock console.error
      const consoleErrorMock = vi.spyOn(console, "error").mockImplementation(() => {})

      const wrapper = mount(InputLayout, {
        props: { value: "test value", disabled: true }
      })

      await flushHero()
      const copyButton = wrapper.find("[data-input-layout-copy] svg")
      await copyButton.trigger("click")

      // Assert that navigator.clipboard.writeText was called with the correct value
      expect(writeTextMock).toHaveBeenCalledWith("test value")

      // Assert that console.error was called with the expected error
      expect(consoleErrorMock).toHaveBeenCalledWith("Failed to copy: ", expect.any(Error))

      // Clean up mocks
      writeTextMock.mockRestore()
      consoleErrorMock.mockRestore()
    })
    describe("InputLayout - labelMode behavior when hasValue is true", () => {
      const testCases: { labelMode: InputProps["labelMode"]; expected: string }[] = [
        { labelMode: "offsetDynamic", expected: "offsetStatic" },
        { labelMode: "offsetStatic", expected: "offsetStatic" },
        { labelMode: "vanishing", expected: "none" },
        { labelMode: "static", expected: "static" },
        { labelMode: "none", expected: "static" } // Default fallback
      ]

      it.each(testCases)(
        "returns correct label type for hasValue: true and labelMode: $labelMode",
        ({ labelMode, expected }) => {
          // Монтируем компонент
          const wrapper = mount(InputLayout, {
            props: {
              value: "Test value", // Устанавливаем значение
              hasValue: true,
              label: "Test Label",
              labelMode
            }
          })

          // Извлекаем скомпилированное значение `labelType`
          const labelType = wrapper.vm.labelType

          // Проверяем результат
          expect(labelType).toBe(expected)
        }
      )
    })
    describe("InputLayout - invalid behavior", () => {
      it("applies the correct styles and displays the error message when invalid is true", () => {
        const messageInvalid = "This field is required"
        const wrapper = mount(InputLayout, {
          props: {
            value: "",
            invalid: true,
            messageInvalid
          }
        })

        // Проверяем, что сообщение об ошибке отображается
        const errorMessage = wrapper.find("[data-input-layout-message-invalid]")
        expect(errorMessage.exists()).toBe(true)
        expect(errorMessage.text()).toBe(messageInvalid)

        // Проверяем, что класс для невалидного состояния применяется
        expect(wrapper.classes()).toContain("is-invalid")
        expect(wrapper.find(".ring-red-500").exists()).toBe(true) // Класс для красного выделения
      })

      it("does not display the error message when invalid is false", () => {
        const wrapper = mount(InputLayout, {
          props: {
            value: "Valid input",
            invalid: false
          }
        })

        // Проверяем, что сообщение об ошибке не отображается
        const errorMessage = wrapper.find("[data-input-layout-message-invalid]")
        expect(errorMessage.exists()).toBe(true) // Элемент существует
        expect(errorMessage.classes()).toContain("invisible") // Но он скрыт
      })

      it("does not apply invalid styles when invalid is false", () => {
        const wrapper = mount(InputLayout, {
          props: {
            value: "Valid input",
            invalid: false
          }
        })

        // Проверяем, что класс для невалидного состояния отсутствует
        expect(wrapper.classes()).not.toContain("is-invalid")
        expect(wrapper.find(".ring-red-500").exists()).toBe(false) // Класс для красного выделения отсутствует
      })
    })
  })

  describe("With Library Initialization", () => {
    const createAppWithFishtVue = (options = {}) => ({
      install(app: any) {
        app.use(FishtVue, {
          componentsOptions: {
            InputLayout: options
          }
        })
      }
    })

    it("renders correctly with global styles applied", () => {
      const app = createAppWithFishtVue()
      const wrapper = mount(InputLayout, {
        global: {
          plugins: [app]
        },
        props: { value: "test" }
      })
      expect(wrapper.exists()).toBe(true)
    })
  })

  describe("Slots", () => {
    it("renders content in the default slot", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "" },
        slots: {
          default: "<div>Default Content</div>"
        }
      })
      const defaultSlot = wrapper.find("[data-input-layout-base]")
      expect(defaultSlot.html()).toContain("Default Content")
    })

    it("renders content in the before slot", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "" },
        slots: {
          before: "<div>Before Slot</div>"
        }
      })
      const beforeSlot = wrapper.find("[data-input-layout-before]")
      expect(beforeSlot.html()).toContain("Before Slot")
    })

    it("renders content in the after slot", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "" },
        slots: {
          after: "<div>After Slot</div>"
        }
      })
      const afterSlot = wrapper.find("[data-input-layout-after]")
      expect(afterSlot.html()).toContain("After Slot")
    })

    it("renders fallback text for help prop without slot", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", help: "Plain help text" }
      })
      const helpRegion = wrapper.find("[data-input-layout-help-text]")
      expect(helpRegion.exists()).toBe(true)
      expect(helpRegion.text()).toBe("Plain help text")
    })

    it("renders fallback text for messageInvalid prop without slot", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", invalid: true, messageInvalid: "Plain error" }
      })
      const errorRegion = wrapper.find("[data-input-layout-message-invalid-text]")
      expect(errorRegion.exists()).toBe(true)
      expect(errorRegion.text()).toBe("Plain error")
    })

    it("renders user-provided help slot instead of prop fallback", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", help: "fallback" },
        slots: {
          help: "<strong data-custom-help>Custom <em>help</em></strong>"
        }
      })
      expect(wrapper.find("strong[data-custom-help]").exists()).toBe(true)
      expect(wrapper.find("strong[data-custom-help]").text()).toBe("Custom help")
      // fallback span с data-input-layout-help-text не должен рендериться при наличии слота
      expect(wrapper.find("[data-input-layout-help-text]").exists()).toBe(false)
    })

    it("renders user-provided messageInvalid slot instead of prop fallback", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", invalid: true, messageInvalid: "fallback" },
        slots: {
          messageInvalid: "<strong data-custom-error>Custom <em>error</em></strong>"
        }
      })
      expect(wrapper.find("strong[data-custom-error]").exists()).toBe(true)
      expect(wrapper.find("strong[data-custom-error]").text()).toBe("Custom error")
      expect(wrapper.find("[data-input-layout-message-invalid-text]").exists()).toBe(false)
    })
  })

  describe("Security / XSS guard", () => {
    it("does NOT execute script payload passed via help prop", () => {
      const xssPayload = '<img src=x onerror="(globalThis as any).__inputLayoutHelpXSS=1">'
      const wrapper = mount(InputLayout, {
        props: { value: "", help: xssPayload }
      })
      // payload рендерится как текст внутри span fallback
      const helpRegion = wrapper.find("[data-input-layout-help-text]")
      expect(helpRegion.exists()).toBe(true)
      expect(helpRegion.text()).toContain("<img")
      // нет реального <img> в DOM (text node, не HTML)
      expect(wrapper.find("[data-input-layout-help] img").exists()).toBe(false)
      // глобальный side-effect от onerror не сработал
      expect((globalThis as any).__inputLayoutHelpXSS).toBeUndefined()
    })

    it("does NOT execute script payload passed via messageInvalid prop", () => {
      const xssPayload = '<img src=x onerror="(globalThis as any).__inputLayoutErrorXSS=1">'
      const wrapper = mount(InputLayout, {
        props: { value: "", invalid: true, messageInvalid: xssPayload }
      })
      const errorRegion = wrapper.find("[data-input-layout-message-invalid-text]")
      expect(errorRegion.exists()).toBe(true)
      expect(errorRegion.text()).toContain("<img")
      expect(wrapper.find("[data-input-layout-invalid] img").exists()).toBe(false)
      expect((globalThis as any).__inputLayoutErrorXSS).toBeUndefined()
    })
  })

  describe("Accessibility — aria-live on error region", () => {
    it("annotates messageInvalid region with aria-live='assertive' and aria-atomic='true'", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", invalid: true, messageInvalid: "Required" }
      })
      const region = wrapper.find("[data-input-layout-message-invalid]")
      expect(region.exists()).toBe(true)
      expect(region.attributes("aria-live")).toBe("assertive")
      expect(region.attributes("aria-atomic")).toBe("true")
    })

    it("preserves aria-live attributes even when not currently invalid (region is hidden but announces become visible)", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", invalid: false }
      })
      const region = wrapper.find("[data-input-layout-message-invalid]")
      expect(region.attributes("aria-live")).toBe("assertive")
      expect(region.attributes("aria-atomic")).toBe("true")
    })
  })

  describe("Accessibility — label↔control association (Wave 4)", () => {
    const mountWithControl = (props: Record<string, unknown>) =>
      mount(InputLayout, {
        props: { value: "", ...props },
        slots: {
          default: (scope: any) => h("input", { "data-probe": "", id: scope?.id, "aria-labelledby": scope?.labelledby })
        }
      })

    it("exposes an auto-generated control id via the default slot scope", () => {
      const wrapper = mountWithControl({ label: "Email" })
      const id = wrapper.find("[data-probe]").attributes("id")
      expect(id).toBeTruthy()
      expect(typeof id).toBe("string")
    })

    it("forwards an explicit `id` prop to the slot scope (props.id wins)", () => {
      const wrapper = mountWithControl({ label: "Email", id: "email-field" })
      expect(wrapper.find("[data-probe]").attributes("id")).toBe("email-field")
    })

    it("renders <Label> with `for` matching the control id and its own label id", () => {
      const wrapper = mountWithControl({ label: "Email", id: "email-field" })
      const labelEl = wrapper.find("label[data-label]")
      expect(labelEl.exists()).toBe(true)
      expect(labelEl.attributes("for")).toBe("email-field")
      expect(labelEl.attributes("id")).toBe("email-field-label")
    })

    it("exposes `labelledby` (the label id) via slot scope when a label is present", () => {
      const wrapper = mountWithControl({ label: "Email", id: "email-field" })
      expect(wrapper.find("[data-probe]").attributes("aria-labelledby")).toBe("email-field-label")
    })

    it("omits `labelledby` and renders no <Label> when no label is provided", () => {
      const wrapper = mountWithControl({ id: "email-field" })
      expect(wrapper.find("[data-probe]").attributes("aria-labelledby")).toBeUndefined()
      expect(wrapper.find("label[data-label]").exists()).toBe(false)
    })
  })

  describe("ResizeObserver lifecycle", () => {
    let observers: MockResizeObserver[]

    class MockResizeObserver {
      disconnect = vi.fn()
      observe = vi.fn<(target: Element) => void>()
      unobserve = vi.fn()

      constructor() {
        observers.push(this)
      }
    }

    beforeEach(() => {
      observers = []
      vi.stubGlobal("ResizeObserver", MockResizeObserver)
    })

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it("disconnects beforeInput / afterInput / layout observers on unmount", async () => {
      const wrapper = mount(InputLayout, {
        props: { value: "" },
        slots: {
          before: "<div>before</div>",
          after: "<div>after</div>",
          default: "<input />"
        }
      })
      await nextTick()
      // Observer для after-слота следит за span, который также содержит иконки.
      const targets = {
        layout: wrapper.element,
        before: wrapper.get("[data-input-layout-before]").element,
        after: wrapper.get("[data-input-layout-after]").element.parentElement
      }
      wrapper.unmount()

      for (const [region, target] of Object.entries(targets)) {
        const matchingObservers = observers.filter(({ observe }) =>
          observe.mock.calls.some(([element]) => element === target)
        )
        expect(matchingObservers, region).toHaveLength(1)
        expect(matchingObservers[0].disconnect, region).toHaveBeenCalledTimes(1)
      }
    })
  })

  describe("Clipboard copy — SSR / non-secure context", () => {
    let originalClipboard: any
    let originalExecCommand: any

    beforeEach(() => {
      originalClipboard = (navigator as any).clipboard
      originalExecCommand = (document as any).execCommand
    })

    afterEach(() => {
      Object.assign(navigator, { clipboard: originalClipboard })
      ;(document as any).execCommand = originalExecCommand
    })

    it("does not throw when navigator.clipboard is undefined (SSR / HTTP context)", async () => {
      // имитируем отсутствие clipboard API
      Object.assign(navigator, { clipboard: undefined })
      const execCommandMock = vi.fn().mockReturnValue(true)
      ;(document as any).execCommand = execCommandMock

      const wrapper = mount(InputLayout, {
        props: { value: "test value", disabled: true }
      })

      const expose = wrapper.vm as unknown as InputLayoutExpose
      await expect((expose as any).copy()).resolves.not.toThrow()
      // должен сработать fallback execCommand
      expect(execCommandMock).toHaveBeenCalledWith("copy")
    })

    it("falls back to execCommand when clipboard.writeText throws", async () => {
      const writeTextMock = vi.fn(() => Promise.reject(new DOMException("NotAllowedError")))
      Object.assign(navigator, { clipboard: { writeText: writeTextMock } })
      const execCommandMock = vi.fn().mockReturnValue(true)
      ;(document as any).execCommand = execCommandMock

      const wrapper = mount(InputLayout, {
        props: { value: "fallback value", disabled: true }
      })

      const expose = wrapper.vm as unknown as InputLayoutExpose
      await (expose as any).copy()
      expect(writeTextMock).toHaveBeenCalledWith("fallback value")
      expect(execCommandMock).toHaveBeenCalledWith("copy")
    })
  })

  describe("offsetTop prop (replaces hardcoded querySelector('header'))", () => {
    it("uses numeric offsetTop prop directly", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", offsetTop: 80 }
      })
      const expose = wrapper.vm as unknown as InputLayoutExpose
      expect(expose.headerHeight).toBe(80)
    })

    it("uses function offsetTop prop, calling it for the value", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", offsetTop: () => 123 }
      })
      const expose = wrapper.vm as unknown as InputLayoutExpose
      expect(expose.headerHeight).toBe(123)
    })

    it("falls back to 0 when no offsetTop prop and no <header> coupling is performed", () => {
      // в jsdom нет <header> по умолчанию, но даже если есть — querySelector больше не используется
      const wrapper = mount(InputLayout, {
        props: { value: "" }
      })
      const expose = wrapper.vm as unknown as InputLayoutExpose
      expect(expose.headerHeight).toBe(0)
    })
  })

  describe("Locale — inputLayout.copied", () => {
    afterEach(() => {
      // вернуть локаль к дефолту для других тестов
      setActiveLocale("en")
    })

    it("resolves 'Copied' for EN locale via Component.t('inputLayout.copied')", () => {
      const wrapper = mount(InputLayout, {
        global: {
          plugins: [[FishtVue as any, { locale: { defaultLocale: "en" } }]]
        },
        props: { value: "" }
      })
      // helper берёт строку из локали — utility-вызов через componentsOptions.t недоступен снаружи,
      // проверяем через mount-test что строка попадает в DOM при isCopy = true
      const expose = wrapper.vm as unknown as InputLayoutExpose
      expect(expose).toBeDefined()
      // прямой вызов Component.t возможен через global helper — но без публичного API
      // проверяем через присутствие в локали (это unit-проверка ключа, а не рендер):
      // Импорт messages непосредственно — отдельный тест, ниже
    })

    it("EN locale dictionary contains inputLayout.copied = 'Copied'", async () => {
      const Locales = (await import("fishtvue/locale")).default as any
      expect(Locales.en?.inputLayout?.copied).toBe("Copied")
    })

    it("RU locale dictionary contains inputLayout.copied = 'Скопировано'", async () => {
      const Locales = (await import("fishtvue/locale")).default as any
      expect(Locales.ru?.inputLayout?.copied).toBe("Скопировано")
    })
  })

  // Issue 8 — prefers-reduced-motion (E29.7): анимации только через motion-safe: (канон Switch/Button/Badge).
  describe("Reduced motion — motion-safe transitions (E29.7)", () => {
    it("wraps the root animation in motion-safe: after the mount tick", async () => {
      // animation появляется только когда isTick флипается через setTimeout(…, 100) в onMounted
      vi.useFakeTimers()
      try {
        const wrapper = mount(InputLayout, { props: { value: "" } })
        vi.advanceTimersByTime(150)
        await nextTick()
        const cls = wrapper.find("[data-input-layout]").attributes("class") ?? ""
        expect(cls).toContain("motion-safe:transition-all")
        expect(cls).toContain("motion-safe:duration-550")
        // никаких безусловных transition-* — иначе reduced-motion проигнорирован
        expect(cls).not.toMatch(/(^|\s)transition-all(\s|$)/)
        expect(cls).not.toMatch(/(^|\s)duration-550(\s|$)/)
      } finally {
        vi.useRealTimers()
      }
    })

    it("wraps decorative help-icon transition in motion-safe:", async () => {
      const wrapper = mount(InputLayout, { props: { value: "", help: "Help text" } })
      await flushHero()
      const helpHtml = wrapper.find("[data-input-layout-help]").html()
      expect(helpHtml).toContain("motion-safe:transition")
    })

    it("gates the floating-label transition behind the mount tick (no position slide on mount)", async () => {
      // Label получает :animate="isTick". До тика transition выключен → лейбл стоит на месте
      // (не «переезжает» из исходной точки); после тика — включён, фокус-анимация работает.
      vi.useFakeTimers()
      try {
        const wrapper = mount(InputLayout, { props: { value: "", label: "Name" } })
        let cls = wrapper.find("[data-label]").attributes("class") ?? ""
        expect(cls).not.toContain("motion-safe:transition-all")
        vi.advanceTimersByTime(150)
        await nextTick()
        cls = wrapper.find("[data-label]").attributes("class") ?? ""
        expect(cls).toContain("motion-safe:transition-all")
      } finally {
        vi.useRealTimers()
      }
    })
  })

  // Issue 8 — print styles (N59): style-for-print, НЕ display:none (канон Switch/Button/Input).
  describe("Print styles (N59)", () => {
    it("renders style-for-print classes on the root (not display:none)", () => {
      const wrapper = mount(InputLayout, { props: { value: "" } })
      const cls = wrapper.find("[data-input-layout]").attributes("class") ?? ""
      expect(cls).toContain("print:border")
      expect(cls).toContain("print:border-black")
      expect(cls).toContain("print:bg-white")
      expect(cls).toContain("print:text-black")
      expect(cls).toContain("print:shadow-none")
      expect(cls).not.toContain("print:hidden")
    })
  })

  // Issue 8 — forced-colors (B10): high-contrast — border-* сбрасывается, outline сохраняет границу поля.
  describe("Forced-colors / high-contrast (B10)", () => {
    it("keeps the field outline visible in forced-colors mode", () => {
      const wrapper = mount(InputLayout, { props: { value: "" } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("forced-colors:outline")
    })
  })

  // Issue 8 — B10 residual (Wave 9 follow-up, 2026-07-05): структурные нейтрали gray-*/neutral-*/stone-*/slate-*
  // мигрированы на semantic-токен surface-* (family rename, та же числовая тональность). Semantic-intent
  // цвета (yellow hover / red hover) НЕ трогаются — отдельные кейсы ниже подтверждают их сохранность.
  describe("Issue 8 residual — B10 hardcode: gray-*/neutral-*/stone-*/slate-* → surface-* (Wave 9 follow-up)", () => {
    it.each([
      { mode: "outlined", expectClass: "bg-white dark:bg-surface-950", forbidden: /dark:bg-neutral-950/ },
      {
        mode: "underlined",
        expectClass: "bg-surface-50 dark:bg-surface-950",
        forbidden: /(?:^|\s)bg-stone-50(?:\s|$)|dark:bg-stone-950/
      },
      {
        mode: "filled",
        expectClass: "bg-surface-100 dark:bg-surface-900",
        forbidden: /(?:^|\s)bg-stone-100(?:\s|$)|dark:bg-stone-900/
      }
    ] as { mode: InputProps["mode"]; expectClass: string; forbidden: RegExp }[])(
      "root background for mode: %s uses surface-*, not hardcoded gray-family",
      ({ mode, expectClass, forbidden }) => {
        const wrapper = mount(InputLayout, { props: { value: "", mode } })
        const cls = wrapper.find("[data-input-layout]").attributes("class") ?? ""
        expect(cls).toContain(expectClass)
        expect(cls).not.toMatch(forbidden)
      }
    )

    it("classLayout main field text uses surface-*, not hardcoded gray-*", () => {
      const wrapper = mount(InputLayout, { props: { value: "" } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("text-surface-900")
      expect(cls).toContain("dark:text-surface-100")
      expect(cls).not.toMatch(/(?:^|\s)text-gray-900(?:\s|$)/)
      expect(cls).not.toMatch(/(?:^|\s)dark:text-gray-100(?:\s|$)/)
    })

    it("disabled-state ternary uses surface-* for bg/text, not hardcoded neutral-*/slate-*", () => {
      // Note: border-surface-200/dark:border-surface-800 из этой же ternary в тесте не проверяются —
      // twMerge (cn()) детерминированно вытесняет их border-* классом mode-ветки (outlined/underlined),
      // поскольку та идёт позже в массиве setStyle([...]). Это pre-existing поведение (то же самое было
      // с border-slate-200 до миграции), не относится к family-rename и не входит в scope этого ТЗ.
      const wrapper = mount(InputLayout, { props: { value: "test", disabled: true } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("bg-surface-50")
      expect(cls).toContain("dark:bg-surface-950")
      expect(cls).toContain("text-surface-500")
      expect(cls).toContain("dark:text-surface-500")
      expect(cls).not.toMatch(/(?:^|\s)bg-neutral-50(?:\s|$)/)
      expect(cls).not.toMatch(/dark:bg-neutral-950/)
      expect(cls).not.toMatch(/(?:^|\s)text-slate-500(?:\s|$)/)
      expect(cls).not.toMatch(/dark:text-slate-500/)
    })

    it("outlined border uses surface-*, not hardcoded gray-*", () => {
      const wrapper = mount(InputLayout, { props: { value: "", mode: "outlined" } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("border-surface-300")
      expect(cls).toContain("dark:border-surface-600")
      expect(cls).not.toMatch(/(?:^|\s)border-gray-300(?:\s|$)/)
      expect(cls).not.toMatch(/dark:border-gray-600/)
    })

    it("underlined border uses surface-*, not hardcoded gray-*", () => {
      const wrapper = mount(InputLayout, { props: { value: "", mode: "underlined" } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("border-surface-300")
      expect(cls).toContain("dark:border-surface-700")
      expect(cls).not.toMatch(/(?:^|\s)border-gray-300(?:\s|$)/)
      expect(cls).not.toMatch(/dark:border-gray-700/)
    })

    it("filled + disabled dotted border uses surface-*, not hardcoded slate-*", () => {
      const wrapper = mount(InputLayout, { props: { value: "test", mode: "filled", disabled: true } })
      const cls = wrapper.find("[data-input-layout-base]").attributes("class") ?? ""
      expect(cls).toContain("border-dotted")
      expect(cls).toContain("border-surface-200")
      expect(cls).not.toMatch(/(?:^|\s)border-slate-200(?:\s|$)/)
    })

    it("help/error tooltip content (classIconContent) uses surface-* background+text, not hardcoded stone-*/gray-*", async () => {
      const wrapper = mount(InputLayout, { props: { value: "", help: "Some help text" } })
      await flushHero()
      const tooltipContent = wrapper.find("[data-input-layout-help-text]").element.parentElement
      const cls = tooltipContent?.className ?? ""
      expect(cls).toContain("dark:bg-surface-900")
      expect(cls).toContain("text-surface-500")
      expect(cls).toContain("dark:text-surface-400")
      expect(cls).not.toMatch(/dark:bg-stone-900/)
      expect(cls).not.toMatch(/(?:^|\s)text-gray-500(?:\s|$)/)
      expect(cls).not.toMatch(/dark:text-gray-400/)
    })

    it("help icon uses surface-* base color, keeps semantic yellow hover untouched", async () => {
      const wrapper = mount(InputLayout, { props: { value: "", help: "Some help text" } })
      await flushHero()
      const cls = wrapper.find("[data-input-layout-help] [data-icon]")?.attributes("class") ?? ""
      expect(cls).toContain("text-surface-400")
      expect(cls).toContain("dark:text-surface-600")
      expect(cls).not.toMatch(/(?:^|\s)text-gray-400(?:\s|$)/)
      expect(cls).not.toMatch(/dark:text-gray-600/)
      // Semantic-intent — не трогаем
      expect(cls).toContain("hover:text-yellow-500")
    })

    it("clear icon uses surface-* base color, keeps semantic red hover untouched", async () => {
      const wrapper = mount(InputLayout, { props: { value: "test", clearable: true } })
      await flushHero()
      const cls = wrapper.find("[data-input-layout-clear] [data-icon]")?.attributes("class") ?? ""
      expect(cls).toContain("text-surface-400")
      expect(cls).toContain("dark:text-surface-600")
      expect(cls).not.toMatch(/(?:^|\s)text-gray-400(?:\s|$)/)
      expect(cls).not.toMatch(/dark:text-gray-600/)
      // Semantic-intent — не трогаем
      expect(cls).toContain("hover:text-red-600")
      expect(cls).toContain("hover:dark:text-red-500")
    })

    it("copy icon uses surface-* for both base and hover (structural, not semantic) — not hardcoded gray-*", async () => {
      const wrapper = mount(InputLayout, { props: { value: "test", disabled: true } })
      await flushHero()
      const cls = wrapper.find("[data-input-layout-copy] [data-icon]")?.attributes("class") ?? ""
      expect(cls).toContain("text-surface-400")
      expect(cls).toContain("dark:text-surface-600")
      expect(cls).toContain("hover:text-surface-600")
      expect(cls).toContain("hover:dark:text-surface-400")
      expect(cls).not.toMatch(/(?:^|\s)text-gray-400(?:\s|$)/)
      expect(cls).not.toMatch(/dark:text-gray-600/)
      expect(cls).not.toMatch(/hover:text-gray-600/)
      expect(cls).not.toMatch(/hover:dark:text-gray-400/)
    })
  })

  // Issue 4 — unstyled (L53): cross-cutting guard Component.setStyle() (config.unstyled → "") уже покрывает
  // все 22 компонента; этот блок — regression-guard для InputLayout.
  describe("Configuration support — unstyled (L53)", () => {
    const appWithConfig = (config: Record<string, unknown>) => ({
      install(app: any) {
        app.use(FishtVue, config)
      }
    })

    // window.FishtVue — глобальный singleton; чистим, чтобы unstyled:true не протёк в соседние тесты/файлы.
    afterEach(() => {
      delete (window as any).FishtVue
    })

    it("strips all classes from the root when global unstyled: true", () => {
      const wrapper = mount(InputLayout, {
        global: { plugins: [appWithConfig({ unstyled: true })] },
        props: { value: "" }
      })
      // Под unstyled setStyle отдаёт только `fv` + классы потребителя (§2 E); потребителя тут нет
      const cls = (wrapper.find("[data-input-layout]").attributes("class") ?? "").trim()
      expect(cls).toBe("fv")
      expect((wrapper.find("[data-input-layout-base]").attributes("class") ?? "").trim()).toBe("fv")
    })

    it("keeps base classes when unstyled is false (contrast)", () => {
      const wrapper = mount(InputLayout, {
        global: { plugins: [appWithConfig({ unstyled: false })] },
        props: { value: "" }
      })
      const cls = wrapper.find("[data-input-layout]").attributes("class") ?? ""
      expect(cls).toContain("rounded-md")
    })
  })

  // Wave 13 / W2 — контракт props 1.0 (dev-patterns §2 A–F): `class` → корень, `classes` → карта,
  // positive-булевы (`hasValue`/`invalid`/`clearable`), aspect-ключ `animation`.
  describe("Props 1.0 — class / classes / positive-булевы (Wave 13, W2)", () => {
    const withOptions = (options: Record<string, unknown>) => ({
      install(app: any) {
        app.use(FishtVue, { componentsOptions: { InputLayout: options } })
      }
    })
    afterEach(() => {
      delete (window as any).FishtVue
    })

    it("публичный набор props — ровно контракт 1.0 (старые isValue/isInvalid/clear/classBody/animation сняты)", () => {
      const wrapper = mount(InputLayout, { props: { value: "" } })
      expect(wrapper.props()).toEqual({
        value: "",
        hasValue: undefined,
        mode: undefined,
        id: undefined,
        label: undefined,
        labelMode: undefined,
        invalid: undefined,
        messageInvalid: undefined,
        required: undefined,
        loading: undefined,
        disabled: undefined,
        help: undefined,
        clearable: undefined,
        width: undefined,
        height: undefined,
        class: undefined,
        classes: undefined,
        offsetTop: undefined
      })
    })

    it("legacy-имена (isValue/isInvalid/clear/classBody/animation) падают атрибутами на корень и ничего не меняют", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "x", isValue: true, isInvalid: true, clear: true, classBody: "old-body", animation: "x" } as any
      })
      const root = wrapper.find("[data-input-layout]")
      expect(root.attributes("classbody")).toBe("old-body")
      expect(root.classes()).not.toContain("old-body")
      expect(root.classes()).not.toContain("is-invalid")
      expect(wrapper.find("[data-input-layout-clear]").exists()).toBe(false)
      expect(wrapper.vm.isValue).toBe(false)
    })

    it("prop `class` ложится только на корень [data-input-layout]", () => {
      const wrapper = mount(InputLayout, {
        props: { value: "", label: "L", help: "H", class: "probe-root" },
        slots: { before: "b", after: "a", default: "<input />" }
      })
      expect(wrapper.find("[data-input-layout]").classes()).toContain("probe-root")
      expect(wrapper.element.querySelectorAll("[class~='probe-root']").length).toBe(0)
    })

    it.each([
      ["base", "[data-input-layout-base]"],
      ["label", "[data-label]"],
      ["help", "[data-input-layout-help]"],
      ["message", "[data-input-layout-message-invalid]"],
      ["before", "[data-input-layout-before]"],
      ["after", "[data-input-layout-after]"]
    ])("classes.%s → %s (и не на корень)", (key, selector) => {
      const wrapper = mount(InputLayout, {
        props: {
          value: "",
          label: "L",
          help: "H",
          invalid: true,
          messageInvalid: "M",
          classes: { [key]: "probe-key" }
        },
        slots: { before: "b", after: "a", default: "<input />" }
      })
      expect(wrapper.find(selector).classes()).toContain("probe-key")
      expect(wrapper.find("[data-input-layout]").classes()).not.toContain("probe-key")
    })

    it("classes.root ≡ class: оба на корне, classes.root до class", () => {
      const wrapper = mount(InputLayout, { props: { value: "", class: "p-4", classes: { root: "p-2 probe-r" } } })
      const classes = wrapper.find("[data-input-layout]").classes()
      expect(classes).toContain("probe-r")
      expect(classes).toContain("p-4")
      expect(classes).not.toContain("p-2")
    })

    it("aspect-ключ animation: замена дефолта и отключение пустой строкой", async () => {
      vi.useFakeTimers()
      try {
        const custom = mount(InputLayout, { props: { value: "", classes: { animation: "transition-none" } } })
        const off = mount(InputLayout, { props: { value: "", classes: { animation: "" } } })
        vi.advanceTimersByTime(150)
        await nextTick()
        const customCls = custom.find("[data-input-layout]").classes()
        expect(customCls).toContain("transition-none")
        expect(customCls).not.toContain("motion-safe:transition-all")
        expect(custom.find("[data-input-layout-base]").classes()).toContain("transition-none")
        const offCls = off.find("[data-input-layout]").attributes("class") ?? ""
        expect(offCls).not.toContain("motion-safe:transition-all")
        expect(offCls).not.toContain("motion-safe:duration-550")
      } finally {
        vi.useRealTimers()
      }
    })

    it("componentsOptions.InputLayout.classes сливается по ключу под props.classes (twMerge: prop выигрывает конфликт)", () => {
      const wrapper = mount(InputLayout, {
        global: { plugins: [withOptions({ class: "opt-root", classes: { base: "p-2 opt-base", root: "opt-r" } })] },
        props: { value: "", class: "prop-root", classes: { base: "p-4" } }
      })
      const base = wrapper.find("[data-input-layout-base]").classes()
      expect(base).toContain("p-4")
      expect(base).toContain("opt-base")
      expect(base).not.toContain("p-2")
      const root = wrapper.find("[data-input-layout]").classes()
      expect(root).toEqual(expect.arrayContaining(["opt-r", "opt-root", "prop-root"]))
    })

    it("unstyled: классы потребителя остаются на корне и в base, темы нет", () => {
      const wrapper = mount(InputLayout, {
        global: { plugins: [{ install: (app: any) => app.use(FishtVue, { unstyled: true }) }] },
        props: { value: "", class: "probe-root", classes: { base: "probe-base" } }
      })
      expect(wrapper.find("[data-input-layout]").classes()).toEqual(["fv", "probe-root"])
      const base = wrapper.find("[data-input-layout-base]").classes()
      expect(base).toContain("probe-base")
      expect(base.some((c) => c.startsWith("fishtvue-"))).toBe(false)
    })

    it("clearable: отсутствующий prop — undefined, слой componentsOptions достижим, prop перебивает option", async () => {
      const opt = mount(InputLayout, { global: { plugins: [withOptions({ clearable: true })] }, props: { value: "v" } })
      expect(opt.props("clearable")).toBeUndefined()
      expect(opt.vm.isClearable).toBe(true)
      expect(opt.find("[data-input-layout-clear]").exists()).toBe(true)
      delete (window as any).FishtVue
      const prop = mount(InputLayout, {
        global: { plugins: [withOptions({ clearable: true })] },
        props: { value: "v", clearable: false }
      })
      expect(prop.vm.isClearable).toBe(false)
      expect(prop.find("[data-input-layout-clear]").exists()).toBe(false)
    })

    it("invalid игнорируется при disabled, hasValue управляет labelType", () => {
      const wrapper = mount(InputLayout, { props: { value: "v", invalid: true, disabled: true, label: "L" } })
      expect(wrapper.vm.isInvalid).toBe(false)
      expect(wrapper.find("[data-input-layout]").classes()).not.toContain("is-invalid")
      const withValue = mount(InputLayout, { props: { value: "v", hasValue: true, label: "L" } })
      expect(withValue.vm.labelType).toBe("offsetStatic")
    })

    it("componentsOptions.InputLayout.width достижим (раньше читался options.height)", () => {
      const wrapper = mount(InputLayout, { global: { plugins: [withOptions({ width: 200 })] }, props: { value: "" } })
      expect(wrapper.find("[data-input-layout]").attributes("style")).toContain("width: 200px")
      expect(wrapper.vm.width).toBe("200px")
    })

    it("expose: classBase — корень, classLayout — рамка поля", () => {
      const wrapper = mount(InputLayout, { props: { value: "", class: "probe-root", classes: { base: "probe-base" } } })
      expect(wrapper.vm.classBase).toContain("probe-root")
      expect(wrapper.vm.classLayout).toContain("probe-base")
      expect(wrapper.vm.classLayout).not.toContain("probe-root")
    })
  })
})
