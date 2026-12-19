import { test, expect } from "@playwright/test"
import { names } from "../scripts/playgrounds.mjs"

const scenarios = {
  Button: async (page, result) => {
    const button = page.getByRole("button", { name: "Increment" })
    await button.focus()
    await page.keyboard.press("Enter")
    await expect(result).toHaveText("1")
    await expect(button).toBeDisabled()
  },
  Input: async (page, result) => {
    await page.locator("main input:not([type=hidden])").first().fill("Hello")
    await expect(result).toHaveText("Hello")
  },
  Textarea: async (page, result) => {
    await page.locator("textarea").fill("one\ntwo")
    await expect(result).toHaveText("one two")
  },
  Switch: async (page, result) => {
    await page.getByText("Enable").click()
    await expect(result).toHaveText("true")
  },
  Label: async (page) => {
    await expect(page.getByRole("textbox", { name: "Username" })).toHaveId("username")
  },
  InputLayout: async (page) => {
    await expect(page.locator("[data-input-layout-message-invalid]")).toBeVisible()
    await expect(page.locator("main input")).toBeVisible()
  },
  Badge: async (page) => {
    await expect(page.getByText("Draft")).toBeVisible()
    await page.locator("main button").click()
    await expect(page.getByText("Draft")).toHaveCount(0)
  },
  Separator: async (page) => {
    await expect(page.locator("[data-separator]")).toContainText("OR")
  },
  Icons: async (page) => {
    await expect(page.locator("main svg")).toBeVisible()
    await expect(page.locator("main svg path").first()).toHaveAttribute("d", /.+/)
  },
  Loading: async (page) => {
    await expect(page.locator("[data-loading]")).toHaveAttribute("role", "status")
    await expect(page.locator("[data-loading]")).toBeVisible()
    await expect(page.locator("[data-loading] svg line")).toHaveCount(8)
  },
  Accordion: async (page) => {
    const trigger = page.getByText("Question")
    await trigger.click()
    await expect(page.getByText("Answer")).toBeVisible()
    await trigger.click()
    await expect(page.getByText("Answer")).not.toBeVisible()
  },
  Alert: async (page) => {
    await page.getByText("Notify").click()
    await expect(page.getByText("Saved")).toBeVisible()
  },
  Dialog: async (page) => {
    await page.getByText("Show").click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toContainText("Details")
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(page.getByText("Show")).toBeFocused()
  },
  FixWindow: async (page) => {
    await page.getByText("Hover").hover()
    await expect(page.getByText("Tooltip")).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(page.getByText("Tooltip")).toBeHidden()
  },
  Menu: async (page, result) => {
    await page.getByText("Save").click()
    await expect(result).toHaveText("saved")
  },
  Select: async (page, result) => {
    await page.locator("[data-select]").first().click()
    await page.getByText("Orange", { exact: true }).first().click()
    await expect(result).toHaveText("orange")
    await page.locator("#cities [data-select]").first().click()
    await page.getByRole("option", { name: "Paris" }).click()
    await expect(page.locator("#cities strong")).toHaveText("Paris")
    await expect(page.locator("#empty-list")).toHaveText("No entries")
  },
  Pagination: async (page, result) => {
    const pageTwo = page.getByRole("button", { name: "Page 2", exact: true })
    await expect(pageTwo).toBeVisible()
    await pageTwo.click()
    await expect(result).toHaveText("2")

    await page.setViewportSize({ width: 390, height: 844 })
    const mobileNext = page.locator("[data-pagination-short-next]")
    await expect(mobileNext).toBeVisible()
    await mobileNext.click()
    await expect(result).toHaveText("3")
  },
  Calendar: async (page, result) => {
    await page.locator("[data-calendar-control]").click()
    await page.locator('[data-date-picker-day][data-date="2024-01-15"][data-outside=false]').click()
    await expect(result).toHaveText("15")
  },
  DatePicker: async (page, result) => {
    const day = page.locator('[data-date-picker-day][data-date="2024-01-15"][data-outside=false]')
    await day.click()
    await expect(day).toHaveAttribute("data-selected", "true")
    await expect(result).toHaveText("15")
  },
  TimePicker: async (page, result) => {
    const hours = page.locator("[data-time-picker]").getByRole("combobox").first()
    await hours.click()
    await page.getByRole("option", { name: "15", exact: true }).click()
    await expect(hours).toHaveText("15")
    await expect(result).toHaveText("15")
  },
  TextEditor: async (page, result) => {
    await page.locator(".ql-editor").first().fill("Hello")
    await expect(result).toContainText("Hello")
    await page.setViewportSize({ width: 390, height: 844 })
    await page.locator("[data-switch-size]").click()
    const editor = page.locator(".editor .ql-container")
    await expect(editor).toBeVisible()
    await expect(page.locator(".editor [data-button]")).toHaveAttribute("aria-label", /.+/)
    await expect(editor).toHaveCSS("height", "674px")
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(editor).toHaveCSS("height", "480px")
  },
  Form: async (page, result) => {
    const submit = page.getByText("Submit", { exact: true }).first()
    await submit.click()
    await expect(result).toBeEmpty()
    await expect(page.locator("form [data-input-layout-message-invalid]").first()).toHaveAttribute(
      "data-invalid",
      "true"
    )
    await page.locator("form input:not([type=hidden])").first().fill("Ada")
    await submit.click()
    await expect(result).toHaveText("Ada")
  },
  Table: async (page) => {
    const rows = page.locator("tbody tr")
    await expect(rows.first()).toContainText("Zoe")
    await page.locator("thead button").first().click()
    await expect(rows.first()).toContainText("Ada")
    await page.locator("main input:not([type=hidden])").first().fill("Zoe")
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText("Zoe")
  },
  Split: async (page) => {
    const panel = page.locator("#left")
    const width = () => panel.evaluate((el) => el.clientWidth)
    const start = await width()
    const separator = page.locator("[data-split-separator]").first()
    await separator.hover()
    await page.mouse.down()
    const box = await separator.boundingBox()
    await page.mouse.move(box.x + 80, box.y + 30, { steps: 10 })
    await page.mouse.up()
    await expect.poll(width).toBeGreaterThan(start + 20)
    const resized = await width()
    await page.reload()
    await expect.poll(width).toBeCloseTo(resized, 0)
  },
  VirtualScroller: async (page) => {
    const row = page.getByText("Row 0", { exact: true })
    await row.hover()
    await page.mouse.wheel(0, 1200)
    await expect(row).toHaveCount(0)
    await expect(page.getByText("Row 32", { exact: true })).toBeVisible()
  }
}

for (const name of names.values()) {
  if (name !== "Config" && !scenarios[name]) throw new Error("Добавьте E2E для " + name)
}

for (const [name, check] of Object.entries(scenarios))
  test(name, async ({ page }, testInfo) => {
    const { source, version, entries, app } = testInfo.project.metadata
    const key = [...names].find(([, component]) => component === name)?.[0]
    expect(key).toBeTruthy()
    if (source === "npm") expect(entries, "Экспорт " + name).toContain("./" + key)
    const { errors, documents } = watchPageLoad(page)
    const hydration = []
    const configRequests = []
    page.on("request", (request) => {
      const url = decodeURIComponent(request.url())
      if (/(lib\/config\/index\.ts|fishtvue\/config\/config\.mjs|fishtvue_config\.js)/.test(url))
        configRequests.push(url)
    })
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (/hydration.*mismatch/i.test(message.text())) hydration.push(message.text())
      else if (
        /failed to resolve component|missing template or render function|injection .* not found/i.test(message.text())
      )
        errors.push(message.text())
    })
    if (name === "Pagination") await page.setViewportSize({ width: 1280, height: 720 })
    const response = await page.goto("/e2e/" + key)
    expect(response.status()).toBe(200)
    if (app === "nuxt" && name === "Select") {
      // Защита от переноса рендера списка на клиент ради устранения mismatch.
      const lists = await page.evaluate(
        (html) => {
          const doc = new globalThis.DOMParser().parseFromString(html, "text/html")
          return Array.from(doc.querySelectorAll('ul[role="listbox"]'), (ul) =>
            Array.from(ul.querySelectorAll("li, #empty-list"), (li) => li.textContent?.trim())
          )
        },
        await response.text()
      )
      expect(lists).toEqual([["Fruit", "Orange"], ["Paris", "Oslo"], ["No entries"]])
    }
    if (app === "nuxt" && name === "Button") {
      const html = await response.text()
      expect(html).toMatch(/<button[^>]*>[^]*?Increment/)
      expect(html).toContain("data-fishtvue-style-id")
    }
    await expect(page.getByRole("link", { name: /^(LOCAL|NPM) ·/ })).toHaveText(source.toUpperCase() + " · " + version)
    await expect(page.locator("main#ready")).toBeVisible({ timeout: 20000 })
    // Дальше Split намеренно перезагружает страницу для проверки persistence.
    expect(documents, "Первичная загрузка без перезагрузок Vite").toHaveLength(1)
    await check(page, page.locator("output"))
    expect(errors).toEqual([])
    expect(configRequests.length, "Загрузка fishtvue/config").toBeGreaterThan(0)
    for (const url of configRequests) expect(url.includes("/lib/config/index.ts"), url).toBe(source === "local")
    expect(hydration).toEqual([])
  })
test("Демонстрационная страница", async ({ page }, testInfo) => {
  const { errors, documents } = watchPageLoad(page)
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (/hydration.*mismatch|invalid prop: type check failed|failed to resolve component/i.test(message.text()))
      errors.push(message.text())
  })
  await page.goto("/")
  // SourceLink заполняет href только после mount. Одного заголовка из SSR недостаточно.
  await expect(page.locator("#playground-source")).toHaveAttribute("href", /^http/, { timeout: 20000 })
  expect(documents, "Первичная загрузка без перезагрузок Vite").toHaveLength(1)
  await expect(page.getByRole("heading", { name: /Welcome to the sandbox/ })).toBeVisible()
  const background = page.locator("canvas[data-dot-background]")
  await expect(background).toHaveAttribute("aria-hidden", "true")
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await expect
      .poll(() =>
        background.evaluate((canvas) => {
          const ratio = window.devicePixelRatio
          if (
            canvas.width !== Math.round(window.innerWidth * ratio) ||
            canvas.height !== Math.round(window.innerHeight * ratio)
          )
            return false
          const pixels = canvas.getContext("2d").getImageData(0, 0, 100, 100).data
          return pixels[3] === 255 && pixels.some((channel, i) => i % 4 === 0 && channel !== pixels[0])
        })
      )
      .toBe(true)
  }
  if (testInfo.project.metadata.app === "nuxt") {
    // Проверяем смену палитры уже смонтированного Canvas, включая режим reduced motion.
    for (const colorScheme of ["dark", "light"]) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await expect
        .poll(() =>
          background.evaluate((canvas) => {
            const pixels = canvas.getContext("2d").getImageData(0, 0, 32, 32).data
            const red = pixels.filter((_, i) => i % 4 === 0)
            return red.sort()[red.length / 2]
          })
        )
        .toBe(colorScheme === "dark" ? 0x17 : 0xf5)
    }
  }
  expect(errors).toEqual([])
})

// Vite может перезагрузить страницу после 504, и проверка интерфейса всё равно пройдёт.
function watchPageLoad(page) {
  const documents = []
  const errors = []
  page.on("response", (response) => {
    if (response.request().isNavigationRequest() && response.frame() === page.mainFrame())
      documents.push(response.url())
    if (response.status() === 504) errors.push(`504 ${response.statusText()} ${response.url()}`)
  })
  return { errors, documents }
}

test("Общая страница Calendar сохраняет выбранные даты при пересоздании", async ({ page }) => {
  const { errors, documents } = watchPageLoad(page)
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (/hydration.*mismatch|failed to resolve|unresolvable type reference/i.test(message.text()))
      errors.push(message.text())
  })
  const response = await page.goto("/components/calendar#multiple")
  expect(response.status()).toBe(200)
  const section = page.locator("section#multiple")
  const control = section.locator("[data-calendar-control]")
  const model = section.locator("dl code")
  await expect(control).toBeVisible()
  await expect(model).toContainText("2026-12-12")
  await expect(model).toContainText("2026-12-16")
  await control.click()
  await page.locator('[data-date-picker-day][data-date="2026-12-17"][data-outside=false]').click()
  await expect(model).toContainText("2026-12-17")
  await expect(section.locator("dl")).toContainText("Открыто")
  await section.getByRole("button", { name: "Пересоздать" }).click()
  await expect(section.locator("dl")).toContainText("Закрыто")
  await expect(model).toContainText("2026-12-17")
  await section.getByRole("button", { name: "Сбросить", exact: true }).click()
  await expect(model).not.toContainText("2026-12-17")
  await expect(model).toContainText("2026-12-12")
  expect(documents).toHaveLength(1)
  expect(errors).toEqual([])
})
