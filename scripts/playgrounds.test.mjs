import test from "node:test"
import nuxtCssSourcemap from "./nuxt-css-sourcemap.mjs"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { playground, sourceEntry, lib, repo, names } from "./playgrounds.mjs"

test("локальный typecheck завершается с ошибкой при единственной диагностике в ../lib/", (t) => {
  const root = mkdtempSync(join(tmpdir(), "fishtvue-types-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cwd = join(root, "sandbox")
  mkdirSync(cwd)
  mkdirSync(join(root, "lib"))
  writeFileSync(
    join(cwd, "tsconfig.json"),
    JSON.stringify({ files: ["index.ts"], compilerOptions: { strict: true, types: [] } })
  )
  writeFileSync(join(cwd, "index.ts"), 'import "../lib/example"')
  writeFileSync(join(root, "lib/example.ts"), 'export const count: number = "wrong"')
  const result = spawnSync(process.execPath, [join(repo, "scripts/typecheck-playground.mjs")], {
    cwd,
    env: { ...process.env, FISHTVUE_SOURCE: "local" },
    encoding: "utf8"
  })
  assert.ifError(result.error)
  assert.equal(result.status, 2)
  assert.match(result.stdout + result.stderr, /\.\.[\\/]lib[\\/]example\.ts.*error TS2322/)
})

test("локальные entry и опубликованный пакет не смешиваются", () => {
  assert.throws(() => playground("vue", "unknown"), /FISHTVUE_SOURCE/)
  const ports = new Set()
  for (const app of ["vue", "nuxt"]) {
    const local = playground(app, "local")
    const npm = playground(app, "npm")
    assert.equal(local.root, lib)
    assert.match(npm.root, /node_modules/)
    assert.equal(local.otherPort, npm.port)
    assert.equal(npm.otherPort, local.port)
    assert.equal(npm.alias.length, 0)
    ports.add(npm.port)
    ports.add(local.port)
  }
  assert.equal(ports.size, 4)
  assert.equal(sourceEntry("table"), join(lib, "table/index.ts"))
  assert.equal(sourceEntry("button"), join(lib, "button/Button.vue"))
  assert.equal(sourceEntry("plugins/nuxt.mjs"), join(lib, "plugins/nuxt.ts"))
  for (const [, name] of readFileSync(join(lib, "index.ts"), "utf8").matchAll(/default as (\w+)/g)) {
    const key = [...names].find(([, component]) => component === name)?.[0]
    assert.ok(key && existsSync(sourceEntry(key)), name)
  }
})

test("песочницы используют только публичные импорты", () => {
  for (const app of ["vue", "nuxt"]) {
    const { dir, manifest } = playground(app, "npm")
    const folders = app === "vue" ? ["src"] : ["components", "pages", "layouts", "composables"]
    const files = folders.flatMap((folder) =>
      readdirSync(join(dir, folder), { recursive: true }).map((file) => join(dir, folder, file))
    )
    if (app === "nuxt") files.push(join(dir, "app.vue"))
    files.push(join(repo, "e2e", "ComponentCase.vue"))
    files.push(
      ...readdirSync(join(repo, "playground", "shared"), { recursive: true }).map((file) =>
        join(repo, "playground", "shared", file)
      )
    )
    for (const file of files.filter((file) => /\.(ts|vue)$/.test(file))) {
      const code = readFileSync(file, "utf8")
      assert.doesNotMatch(code, /["'](?:\.\.\/)+lib\//, file)
      for (const [, name] of code.matchAll(/["']#?fishtvue\/([^"']+)["']/g)) {
        assert.ok(manifest.exports["./" + name], file + " → " + name)
      }
    }
  }
})

test("общие страницы покрывают все карточки каталога", () => {
  const catalog = readFileSync(join(repo, "playground/shared/catalog.ts"), "utf8")
  const pages = readFileSync(join(repo, "playground/shared/pages.ts"), "utf8")
  const slugs = [...catalog.matchAll(/slug: "([^"]+)"/g)].map(([, slug]) => slug)
  for (const slug of slugs)
    assert.match(pages, new RegExp(`(?:^|\\n)\\s*"?${slug.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}"?:`), slug)
  assert.equal(slugs.length, 21)
})

test("Nuxt 4 переносит css.devSourcemap в Vite 8 с сохранением явных настроек", () => {
  for (const css of [true, false]) {
    const config = { css: { devSourcemap: css }, dev: { sourcemap: { js: false } } }
    assert.deepEqual(nuxtCssSourcemap.config(config), { dev: { sourcemap: { js: false, css } } })
    assert.deepEqual(config.css, {})
    assert.equal(nuxtCssSourcemap.config(config), undefined)
  }
  for (const sourcemap of [true, false, { css: true }, { css: false }]) {
    const config = { css: { devSourcemap: true }, dev: { sourcemap } }
    assert.equal(nuxtCssSourcemap.config(config), undefined)
    assert.deepEqual(config, { css: {}, dev: { sourcemap } })
  }
})
