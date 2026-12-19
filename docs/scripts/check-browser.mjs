import { chromium } from "playwright-core"
import { spawn } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { setTimeout as wait } from "node:timers/promises"
import { fileURLToPath } from "node:url"
import assert from "node:assert/strict"
import { checkVisual } from "./visual.mjs"

const cwd = fileURLToPath(new URL("../", import.meta.url))
const port = process.env.DOCS_TEST_PORT ?? "4183"
const base = "http://127.0.0.1:" + port
const server = spawn(process.execPath, [".output/server/index.mjs"], {
  cwd,
  env: { ...process.env, HOST: "127.0.0.1", PORT: port },
  stdio: ["ignore", "ignore", "inherit"]
})
const paths = readdirSync(cwd + "content", { recursive: true })
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const [lang, ...rest] = file.split("/")
    const slug = rest
      .map((part) => part.replace(/^\d+\./, "").toLowerCase())
      .join("/")
      .replace(/\.md$/, "")
      .replace(/\/index$/, "")
    return (lang === "ru" ? "/ru/" : "/") + slug
  })
const reports = new Map()
const problems = []
let editors = 0
let browser
try {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error("Сервер завершился до запуска")
    if (
      await fetch(base + "/sitemap.xml")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break
    await wait(250)
  }
  const thumbnail = await fetch(base + "/_ipx/w_32/avatars/Ava_Johnson.jpg")
  if (
    !thumbnail.ok ||
    !thumbnail.headers.get("content-type")?.startsWith("image/") ||
    !(await thumbnail.arrayBuffer()).byteLength
  )
    problems.push(["/_ipx/w_32/avatars/Ava_Johnson.jpg", thumbnail.status])
  // Перехват каждого запроса через route() отключает HTTP-кеш даже для неизменяемых чанков Nuxt.
  browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? undefined : "chrome",
    headless: true,
    args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"]
  })
  const context = await browser.newContext({ viewport: { width: 1360, height: 940 }, timezoneId: "America/New_York" })
  const queue = [...paths]
  await Promise.all(
    Array.from({ length: 2 }, async () => {
      const page = await context.newPage()
      let current
      page.on("pageerror", (error) => problems.push([current, error.stack]))
      page.on("console", (m) => {
        if (/hydration|unhandled|failed to resolve component/i.test(m.text()))
          problems.push([page.url(), m.text().slice(0, 500)])
      })
      while (queue.length) {
        current = queue.shift()
        try {
          const response = await page.goto(base + current, { waitUntil: "load", timeout: 30000 })
          if (!response.ok()) problems.push([current, response.status()])
          await page.waitForFunction(() => document.querySelector("#__nuxt")?.__vue_app__, null, { timeout: 6500 })
          await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
          )
          const report = await page.evaluate(() => {
            const article = document.querySelector("article")
            return {
              heading: article?.querySelector("h1")?.textContent?.trim(),
              unknown: Array.from(article?.querySelectorAll("*") ?? [])
                .filter((el) => el instanceof window.HTMLUnknownElement)
                .map((el) => el.tagName)
                .slice(0, 3),
              ids: Array.from(document.querySelectorAll("[id]"), (el) => el.id),
              links: Array.from(
                new Set(
                  Array.from(article?.querySelectorAll("a[href]") ?? [], (el) => el.href).filter((link) =>
                    link.startsWith(location.origin)
                  )
                )
              ),
              overflow: document.documentElement.scrollWidth > window.innerWidth + 2
            }
          })
          reports.set(current, report)
          if (
            !report.heading ||
            /Page not found|Страница не найдена/i.test(report.heading) ||
            report.unknown.length ||
            report.overflow
          )
            problems.push([current, report.heading, report.unknown, report.overflow])
        } catch (e) {
          problems.push([current, e.message.slice(0, 160)])
        }
      }
      await page.close()
    })
  )
  console.log("Проверено страниц", reports.size)
  for (const [path, r] of reports)
    for (const link of r.links) {
      const target = new URL(link)
      const dest = target.pathname.replace(/\/$/, "")
      if (!/^\/(ru\/)?(components|configuration|installation|gettingstarted)\//.test(dest)) continue
      if (!reports.has(dest)) problems.push([path, "404", dest])
      else if (target.hash && !reports.get(dest).ids.includes(decodeURIComponent(target.hash.slice(1))))
        problems.push([path, "anchor", dest + target.hash])
      if (path.startsWith("/ru/") && !dest.startsWith("/ru/")) problems.push([path, "locale", dest])
    }
  // При всплытии события Vue сравнивает его время с моментом привязки обработчика.
  // Для SPA-переходов нужны идущие часы. Дату для снимков фиксируем после обеих локалей.
  const observe = (page) => {
    page.on("pageerror", (e) => problems.push([page.url(), e.message]))
    page.on("console", (m) => {
      if (/hydration|unhandled|failed to resolve component/i.test(m.text()))
        problems.push([page.url(), m.text().slice(0, 500)])
    })
  }
  for (const lang of ["", "/ru"]) {
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    observe(page)
    try {
      await page.goto(base + lang + "/components/form/textarea")
      const field = page.locator("article textarea").first()
      await field.waitFor()
      const trigger = page.locator("[data-search-trigger]")
      await trigger.waitFor()
      const originalTrigger = await trigger.elementHandle()
      await trigger.click()
      const search = page.getByRole("dialog").getByRole("textbox")
      assert.ok(await search.evaluate((el) => el.labels?.[0]?.textContent.trim()))
      await search.fill("Calendar")
      for (const width of [390, 1440, 390, 1360]) {
        await page.setViewportSize({ width, height: 940 })
        await page.evaluate(() => new Promise(requestAnimationFrame))
        assert.equal(await trigger.count(), 1)
        assert.ok(await originalTrigger.evaluate((el) => el.isConnected))
      }
      await page.locator(".search [role=option]").first().waitFor()
      await search.press("Escape")
      await search.waitFor({ state: "hidden" })
      // SPA-переходы между вкладками не должны пересоздавать поиск и оставлять устаревшие hooks.
      for (const suffix of ["/customizable", "/api", ""]) {
        const path = lang + "/components/form/textarea" + suffix
        await page
          .locator(`main a[href="${path}"]`)
          .filter({ has: page.locator("button") })
          .first()
          .click()
        await page.waitForURL(base + path)
        await page.locator("article[aria-busy=false] h1").waitFor()
        assert.ok(await originalTrigger.evaluate((el) => el.isConnected))
      }
      await field.waitFor()
    } catch (e) {
      problems.push([page.url(), e.message.slice(0, 1000)])
    } finally {
      await page.close()
    }
  }
  for (const lang of ["", "/ru"]) {
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    await page.clock.setFixedTime(new Date("2026-12-19T13:00:00Z"))
    // Изолируем буфер обмена тестовой страницы от буфера пользователя.
    await page.addInitScript(() => {
      Object.defineProperty(navigator.clipboard, "writeText", {
        value: async (value) => {
          window.copiedExample = value
        }
      })
    })
    observe(page)
    try {
      for (const [from, to] of [
        ["form/calendate/api", "form/calendar/api"],
        ["panel/dialog/api", "overlay/dialog/api"],
        ["table/api#methods", "data/table/api#expose"],
        ["data/table/igrouping", "data/table/api#tablegrouping"]
      ]) {
        await page.goto(base + lang + "/components/" + from)
        await page.waitForURL(base + lang + "/components/" + to)
      }
      for (const tab of ["/api", "/customizable", ""]) {
        await page.goto(base + lang + "/components/form/aria" + tab)
        await page.waitForURL(base + lang + "/components/form/textarea" + tab)
      }
      const field = page.locator("article textarea").first()
      await field.fill("FishtVue")
      assert.equal(await field.inputValue(), "FishtVue")
      await page.goto(base + lang + "/components/form/label")
      const email = page.locator('article input[type="email"]').first()
      await page.locator("article label[for]").first().click()
      assert.ok(await email.evaluate((el) => el === document.activeElement))
      await page.goto(base + lang + "/components/data/virtualscroller")
      await page.locator("article [data-demo-row]").first().waitFor()
      await page
        .locator("article output")
        .filter({ hasText: /0 … [1-9]/ })
        .first()
        .waitFor()
      await page.getByRole("button", { name: "↓ 5000", exact: true }).click()
      await page.getByText("# 5000", { exact: true }).waitFor()
      const rendered = await page.locator("article [data-demo-row]").count()
      assert.ok(rendered > 0 && rendered < 100)
      await page.goto(base + lang + "/components/form/texteditor")
      await page.locator("article .ql-editor").first().waitFor()
      for (const path of paths.filter(
        (path) =>
          path.startsWith(lang + "/components/") &&
          path.endsWith("/customizable") &&
          !/\/(calendar|date-picker|time-picker)\//.test(path)
      )) {
        await page.goto(base + path)
        const field = page.locator('article [data-option="class"] textarea')
        const code = page.locator("article [data-example-code] pre")
        await code.waitFor()
        const initial = await code.textContent()
        // Сравниваем сам вывод Shiki без плавающей кнопки и обрезки соседней панелью.
        // Размеры в реальной раскладке проверяются до изоляции блока для снимка.
        const snapshot = async () => {
          await page.mouse.move(0, 0)
          await code.evaluate(async (el) => {
            await document.fonts.ready
            const transitions = []
            for (let node = el; node; node = node.parentElement) {
              for (const effect of node.getAnimations()) {
                if (effect.playState === "running" && Number.isFinite(effect.effect?.getComputedTiming().endTime))
                  transitions.push(effect.finished)
              }
            }
            await Promise.allSettled(transitions)
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
          })
          const box = await code.boundingBox()
          assert.ok(box && box.width > 0 && box.height > 0)
          const width = Math.round(box.width)
          const height = Math.round(box.height)
          const image = await page.screenshot({
            clip: { x: 0, y: 0, width, height },
            animations: "disabled",
            style: `*:has([data-example-code]) { transform:none!important; translate:none!important; transition:none!important; animation:none!important; filter:none!important; opacity:1!important; contain:none!important; }
            [data-example-code] pre { position: fixed !important; top: 0 !important; left: 0 !important; width: ${width}px !important; height: ${height}px !important; z-index: 2147483647 !important; margin: 0 !important; overflow: hidden !important; }
            body *:not(:has([data-example-code])):not([data-example-code]):not([data-example-code] *) { visibility: hidden !important; }`
          })
          return { width, height, image }
        }
        // Первый кадр после навигации может ещё содержать переход между страницами.
        const stableSnapshot = async () => {
          let previous = await snapshot()
          for (let i = 0; i < 5; i++) {
            const next = await snapshot()
            if (next.image.equals(previous.image)) return next
            previous = next
          }
          throw new Error("Снимок кода не стабилизировался")
        }
        const before = await stableSnapshot()
        await field.fill("text-red-500")
        await code.filter({ hasText: "text-red-500" }).waitFor()
        await page.locator("article [data-copy-example]").click()
        await page.waitForFunction(() => window.copiedExample?.includes("text-red-500"))
        assert.equal(await page.evaluate(() => window.copiedExample), await code.textContent())
        await page.getByText(lang ? "Сбросить настройки" : "Reset options", { exact: true }).click()
        await code.filter({ hasText: "text-red-500" }).waitFor({ state: "detached" })
        assert.equal(await code.textContent(), initial)
        const after = await stableSnapshot()
        assert.equal(after.width, before.width)
        assert.equal(after.height, before.height)
        assert.ok(before.image.equals(after.image), "После сброса изменился вид блока кода")
        editors++
      }
      await page.goto(base + lang + "/components/form/input/customizable")
      await page.locator("article details summary").first().click()
      await page.locator("article details input").first().fill("text-red-500")
      await page.locator("article .shiki").filter({ hasText: "text-red-500" }).first().waitFor()
      await page.getByText(lang ? "Сбросить настройки" : "Reset options", { exact: true }).click()
      await page.locator("article .shiki").filter({ hasText: "text-red-500" }).first().waitFor({ state: "detached" })
      await page.goto(base + lang + "/components/data/table")
      await page.locator("article table tbody tr").first().waitFor()
      const previews = page.locator("article [data-preview][aria-busy]")
      assert.equal(await previews.count(), 65)
      // Прокручиваем весь список, чтобы отложенный рендер не скрыл ошибки отдельных примеров.
      for (const preview of await previews.all()) {
        await preview.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }))
        await preview
          .locator('[data-preview-scroll] > :not([aria-hidden="true"])')
          .first()
          .waitFor({ state: "attached" })
      }
      assert.equal(await page.locator("article [data-preview][aria-busy=false]").count(), 65)
      await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
      await page.setViewportSize({ width: 390, height: 844 })
      for (const [name, attr] of [
        ["calendar", "calendar"],
        ["date-picker", "date-picker"],
        ["time-picker", "time-picker"]
      ]) {
        await page.goto(base + lang + "/components/form/" + name + "/customizable")
        await page
          .locator("article [data-" + attr + "]")
          .first()
          .waitFor()
        const select = page.locator("article select").first()
        const original = await select.inputValue()
        await select.focus()
        await page.keyboard.press(
          original === (await select.locator("option").first().getAttribute("value")) ? "ArrowDown" : "ArrowUp"
        )
        await page.keyboard.press("Enter")
        if ((await select.inputValue()) === original) await select.selectOption({ index: 1 })
        assert.notEqual(await select.inputValue(), original)
        await page.locator("[data-reset]").click()
        assert.equal(await select.inputValue(), original)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2))
      }
      await page.goto(base + lang + "/components/form/calendar")
      await page.locator("article [data-calendar]").first().waitFor()
    } catch (e) {
      problems.push([page.url(), e.message.slice(0, 1000)])
    }
    await page.close()
  }
  console.log("Проверено редакторов", editors)
  let visual = 0
  for (const width of [390, 1440]) {
    for (const colorScheme of ["light", "dark"]) {
      const view = await browser.newContext({
        colorScheme,
        reducedMotion: "reduce",
        locale: "en-US",
        timezoneId: "Europe/Moscow",
        viewport: { width, height: width === 390 ? 844 : 960 },
        isMobile: width === 390,
        hasTouch: width === 390
      })
      const page = await view.newPage()
      page.setDefaultTimeout(12000)
      await page.clock.setFixedTime(new Date("2026-12-19T13:00:00Z"))
      await page.addInitScript(() => {
        if (!location.pathname.endsWith("/data/table")) return
        // Повторяемый набор тестовых данных. Работает только в тестовой вкладке Table.
        let seed = 173
        Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      })
      page.on("pageerror", (error) => problems.push([page.url(), width, colorScheme, error.stack]))
      for (const lang of ["", "/ru"]) {
        try {
          await checkVisual(page, base + lang)
          visual++
          console.log("Проверено раскладок", visual)
        } catch (e) {
          problems.push([page.url(), width, colorScheme, e.message.slice(0, 600)])
        }
      }
      await view.close()
    }
  }
  if (reports.size !== paths.length) problems.push(["pages", reports.size, paths.length])
  if (visual !== 8) problems.push(["visual", visual, 8])
  if (editors !== 24) problems.push(["editors", editors, 24])
  console.log(
    JSON.stringify({
      checked: reports.size,
      visual,
      editors,
      links: [...reports.values()].reduce((n, r) => n + r.links.length, 0),
      issues: problems.length
    })
  )
  if (problems.length) {
    console.error(JSON.stringify(problems, null, 2))
    process.exitCode = 1
  }
} finally {
  await browser?.close()
  server.kill()
}
