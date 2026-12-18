import { defineConfig } from "@playwright/test"
import { playground } from "./scripts/playgrounds.mjs"

const apps = process.env.E2E_APP || "all"
const mode = process.env.E2E_MODE || "local"
const targets = []
for (const app of ["vue", "nuxt"])
  for (const source of ["local", "npm"]) {
    if ((apps !== "all" && apps !== app) || (mode !== "all" && mode !== source)) continue
    const { port, info, manifest } = playground(app, source)
    targets.push({ app, source, info, entries: Object.keys(manifest.exports ?? {}), port: port + 10000 })
  }
if (!targets.length) throw new Error("Проверьте E2E_APP и E2E_MODE")
export default defineConfig({
  testDir: "./e2e",
  timeout: 45000,
  expect: { timeout: 8000 },

  workers: 2,
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { browserName: "chromium", trace: "retain-on-failure", screenshot: "only-on-failure", timezoneId: "UTC" },
  projects: targets.map(({ app, source, info, entries, port }) => ({
    name: app + "-" + source,
    metadata: { ...info, entries, app },
    use: { baseURL: "http://localhost:" + port }
  })),
  webServer: targets.map(({ app, source, port }) => ({
    command: "node scripts/run-playground.mjs " + app + " dev " + source,
    env: { FISHTVUE_E2E: "1", PORT: String(port), NUXT_TELEMETRY_DISABLED: "1" },
    url: "http://localhost:" + port + "/e2e/button",
    reuseExistingServer: false,
    timeout: 120000,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5000 }
  }))
})
