import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"

const versions = {
  vue: "3.5.48",
  nuxt3: "3.21.11",
  nuxt4: "4.7.1"
}

const [consumer, archive] = process.argv.slice(2)
if (!Object.hasOwn(versions, consumer) || !archive) {
  throw new Error("Usage: node scripts/check-package-consumer.mjs <vue|nuxt3|nuxt4> <tarball>")
}

const workspace = mkdtempSync(join(tmpdir(), "fishtvue-consumer-"))
const label = "FishtVue SSR package smoke"

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: workspace,
    env: { ...process.env, CI: "true", NUXT_TELEMETRY_DISABLED: "1" },
    stdio: "inherit"
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed (${result.status ?? result.signal})`)
}

try {
  // Установка вне репозитория исключает workspace aliases и зависимости соседних проектов.
  copyFileSync(resolve(archive), join(workspace, "fishtvue.tgz"))
  const dependencies = { fishtvue: "file:./fishtvue.tgz", vue: versions.vue }
  if (consumer !== "vue") dependencies.nuxt = versions[consumer]
  // Nuxt 3 и его плагины ожидают Vite как peer при строгой установке.
  if (consumer === "nuxt3") dependencies.vite = "7.3.8"
  writeFileSync(join(workspace, "package.json"), JSON.stringify({ private: true, type: "module", dependencies }))
  if (consumer === "nuxt3") {
    // Nuxt 3.21.11 ставит CLI 3.37, чей peer-диапазон schema рассчитан на Nuxt 4.
    // Принимаем только эту пару в fixture. Остальные peer-конфликты останавливают проверку.
    const cliVersion = "3.37.0"
    writeFileSync(
      join(workspace, "pnpm-workspace.yaml"),
      `overrides:
  "nuxt@${versions.nuxt3}>@nuxt/cli": "${cliVersion}"
peerDependencyRules:
  allowedVersions:
    "@nuxt/cli@${cliVersion}>@nuxt/schema": "${versions.nuxt3}"\n`
    )
  }

  run("pnpm", [
    "install",
    "--ignore-scripts",
    "--config.auto-install-peers=false",
    "--config.engine-strict=true",
    "--config.strict-peer-dependencies=true",
    "--reporter=append-only"
  ])

  if (consumer === "vue") {
    run(process.execPath, [
      "--input-type=module",
      "--eval",
      `
import assert from "node:assert/strict"
import { createSSRApp, h } from "vue"
import { renderToString } from "vue/server-renderer"
import { Button as BarrelButton } from "fishtvue"
import Button from "fishtvue/button"
import FishtVue from "fishtvue/config"
import nuxtModule from "fishtvue/module"

assert.equal(BarrelButton, Button)
assert.equal(typeof nuxtModule, "function")
assert.equal((await nuxtModule.getMeta()).name, "fishtvue")
const app = createSSRApp({ render: () => h(Button, { label: "${label}" }) })
app.use(FishtVue)
const html = await renderToString(app)
assert.match(html, /<button\\b/)
assert.ok(html.includes("${label}"), html)
`
    ])
  } else {
    // Тот же переход на Vite 8, что и в песочнице Nuxt 4. Проект остаётся изолированным.
    if (consumer === "nuxt4") {
      copyFileSync(new URL("./nuxt-css-sourcemap.mjs", import.meta.url), join(workspace, "nuxt-css-sourcemap.mjs"))
    }
    writeFileSync(
      join(workspace, "nuxt.config.ts"),
      `${consumer === "nuxt4" ? 'import nuxtCssSourcemap from "./nuxt-css-sourcemap.mjs"' : ""}
export default defineNuxtConfig({
  ${consumer === "nuxt4" ? "vite: { plugins: [nuxtCssSourcemap] }," : ""}
  modules: ["fishtvue/module"],
  fishtvue: { prefix: "Fv" },
  nitro: { prerender: { routes: ["/"], failOnError: true } }
})\n`
    )
    writeFileSync(join(workspace, "app.vue"), `<template><FvButton label="${label}" /></template>\n`)
    run("pnpm", ["exec", "nuxt", "prepare"])
    run("pnpm", ["exec", "nuxt", "build"])
    const html = readFileSync(join(workspace, ".output/public/index.html"), "utf8")
    const buttons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? []
    assert.ok(
      buttons.some((button) => button.includes(label)),
      "Nuxt SSR did not render the auto-imported Button"
    )
    assert.ok(html.includes('data-fishtvue-style-id="BaseComponent"'), "Nuxt SSR did not inject FishtVue styles")
  }

  console.log(`FishtVue package smoke passed: ${consumer} on Node ${process.versions.node}`)
} finally {
  rmSync(workspace, { recursive: true, force: true })
}
