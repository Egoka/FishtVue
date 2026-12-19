import assert from "node:assert/strict"

// Проверки геометрии выполняются в настоящем layout браузера, без зависимости от порядка демо.
export async function checkVisual(page, url, record = () => {}) {
  const problems = []
  const open = async (slug, selector) => {
    await page.goto(url + "/components/" + slug)
    const target = page.locator("article " + selector).first()
    if (slug === "data/table") await page.locator("#table-search-example").scrollIntoViewIfNeeded()
    await target.waitFor({ state: "visible" })
    await target.evaluate(async (el) => {
      await document.fonts.ready
      el.scrollIntoView({ block: "center", behavior: "instant" })
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    })
    await record(slug, target)
    return target
  }
  const check = (ok, title) => {
    if (!ok) problems.push(title)
  }
  const fits = (el) => el.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)
  const calendar = await open("components", "[data-calendar]")
  check(
    await calendar.evaluate(
      (e) => e.offsetWidth >= 140 && e.querySelector("[data-label-text]").scrollWidth <= e.offsetWidth
    ),
    "Calendar в каталоге"
  )
  await page.locator("[data-search-trigger]").first().waitFor()
  check((await page.locator("[data-search-trigger]").count()) === 1, "Единственный поиск в шапке")
  const originalPath = page.url()
  await calendar.locator("[data-calendar-control]").click()
  const popup = page.locator("[data-calendar-picker]:visible").first()
  await popup.waitFor()
  check(
    page.url() === originalPath &&
      (await popup.evaluate((e) => {
        const b = e.getBoundingClientRect()
        return b.left >= -1 && b.right <= window.innerWidth + 1
      })),
    "Открытие Calendar"
  )
  await page.keyboard.press("Escape")
  const message = await open(
    "form/layout",
    "[data-validation-demo] [data-input-layout-message-invalid][data-invalid=true]:visible"
  )
  check(
    await message.evaluate((e) => {
      const frame = e.closest("[data-preview]")
      const r = e.getBoundingClientRect()
      return r.bottom <= frame.getBoundingClientRect().bottom + 1 && e.scrollWidth <= e.clientWidth + 1
    }),
    "Сообщение валидации"
  )
  const input = page.locator("article [data-validation-demo] input").first()
  await input.fill("test")
  await message.waitFor({ state: "hidden" })
  await input.fill("")
  await message.waitFor()
  const width = page.locator("[data-width-example]")
  check(
    await width.evaluate((el) => {
      const scroller = el.closest("[data-preview-scroll]")
      scroller.scrollLeft = 0
      const left = el.getBoundingClientRect().left >= scroller.getBoundingClientRect().left - 1
      scroller.scrollLeft = scroller.scrollWidth
      return left && el.getBoundingClientRect().right <= scroller.getBoundingClientRect().right + 1
    }),
    "Границы поля 500px"
  )
  const badges = await open("misc/badge", "[data-badge-grid]")
  check(
    await badges.evaluate((e) => {
      const boxes = [...e.children].map((c) => c.getBoundingClientRect())
      return (
        boxes.length > 2 &&
        boxes.every((b, i) =>
          boxes
            .slice(i + 1)
            .every((a) => a.top >= b.bottom || a.bottom <= b.top || a.left >= b.right || a.right <= b.left)
        )
      )
    }),
    "Наложение Badge"
  )
  const close = badges.locator("[data-badge-close]").first()
  const before = await badges.locator("[data-badge]").count()
  await close.click()
  check((await badges.locator("[data-badge]").count()) === before - 1, "Закрытие Badge")
  const split = await open("panel/split", "[data-panel-demo]")
  check(
    await split.evaluate((e) =>
      [...e.querySelectorAll("[data-split-item]")].every((p) => p.scrollWidth <= p.clientWidth + 2)
    ),
    "Подписи Split"
  )
  const menu = await open("menu/menu", "[data-horizontal-menu]")
  check(
    !(await menu.innerText()).includes("<div>") &&
      (await menu.evaluate((e) =>
        [...e.querySelectorAll("[data-menu]")].every(
          (m) =>
            m.offsetWidth <= e.clientWidth + 1 &&
            m.querySelector("[data-menu-item]").getBoundingClientRect().left >= m.getBoundingClientRect().left
        )
      )),
    "Границы Menu"
  )
  const api = await open("form/calendar/api", "code:has-text('componentsOptions.TimePicker.classes.control')")
  check(
    await api.evaluate((e) => {
      const a = e.closest("article")
      const key = [...a.querySelectorAll("code")].find((c) =>
        c.textContent.includes("componentsOptions.TimePicker.classes.control")
      )
      return key && key.getBoundingClientRect().right <= window.innerWidth && a.scrollWidth <= a.clientWidth + 1
    }),
    "Ключ Calendar API"
  )
  const editor = await open("form/select/customizable", "[data-editor-preview]")
  check(await fits(editor), "Ширина редактора")
  const code = page.locator("article [data-example-code] pre")
  await code.waitFor({ state: "attached" })
  check(!(await code.textContent()).includes("&quot;"), "Лишнее экранирование")
  check((await page.locator("[data-option=searchable] [role=switch]").count()) > 0, "Переключатель поиска")
  const field = page.locator('[data-option="class"] textarea')
  await field.fill("font-bold")
  const size = page.viewportSize()
  await page.setViewportSize({ width: size.width < 768 ? 1440 : 390, height: size.height })
  await page.waitForFunction(
    () => document.querySelector("[data-editor]")?.dataset.narrow === String(window.innerWidth < 768)
  )
  check((await field.inputValue()) === "font-bold" && (await code.textContent()).includes("font-bold"), "Смена ширины")
  check((await page.locator("[data-search-trigger]").count()) === 1, "Поиск при смене ширины")
  await page.setViewportSize(size)
  const button = await open("button/button", "[data-button-modes] button")
  const ratio = await button.evaluate((el) => {
    const css = getComputedStyle(el)
    const lum = (color) =>
      color
        .match(/[\d.]+/g)
        .slice(0, 3)
        .reduce((sum, c, i) => {
          const x = Number(c) / 255
          return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
        }, 0)
    const a = lum(css.color),
      b = lum(css.backgroundColor)
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  })
  check(ratio >= 4.5, "Контраст Button " + ratio.toFixed(2))
  check((await page.locator("[data-search-trigger]:visible svg").count()) > 0, "Поиск без сети")
  if (page.viewportSize().width < 768)
    check((await page.locator("[data-navigation-trigger]:visible svg").count()) > 0, "Меню без сети")
  const formInput = await open("form/form", "[data-input-control][placeholder]")
  const placeholderHidden = () =>
    formInput.evaluate((e) => {
      const css = getComputedStyle(e, "::placeholder")
      return css.opacity === "0" || css.color === "rgba(0, 0, 0, 0)" || css.color === "transparent"
    })
  check(await placeholderHidden(), "Подпись и placeholder до фокуса")
  await formInput.focus()
  check(!(await placeholderHidden()), "Подсказка при фокусе")
  const select = await open("form/select", "[data-select-control]")
  await select.click()
  const option = page.locator("[data-select-list]:visible [role=option]").first()
  await option.click()
  check(!!(await page.locator("article output").first().innerText()), "Выбор Select")
  const panel = await open("panel/accordion", "[data-panel-style]")
  await panel.locator("[role=switch]").click()
  check(
    (await page.locator("article [data-accordion-panel].custom-accordion-class:visible").count()) > 0,
    "Оформление Accordion"
  )
  const hover = await open("overlay/fixwindow", "[data-hover-demo]")
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await hover.tap()
  else await hover.hover()
  await hover.locator("[data-fix-window]").waitFor({ state: "visible" })
  const demo = await open("data/table", "[data-table-search-demo]")
  const search = demo.locator("[data-table-search] input")
  const rows = demo.locator("tbody tr")
  for (const size of [100, 101, 500]) {
    await demo.locator("select").selectOption(String(size))
    await rows.first().waitFor()
    check(
      (await search.getAttribute("aria-describedby")) === (await demo.locator("p").first().getAttribute("id")),
      "Связь подсказки Table"
    )
    await search.fill("NoMatch12345678")
    if (size > 100) {
      check((await rows.count()) > 0, "Ожидание подтверждения")
      if (size === 101) await search.blur()
      else await search.press("Enter")
    }
    await rows.first().waitFor({ state: "detached" })
    await search.fill("")
    await search.blur()
    await rows.first().waitFor()
  }
  assert.deepEqual(problems, [], url + " " + page.viewportSize().width + " " + problems.join(", "))
}
