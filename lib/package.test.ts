import { describe, expect, it } from "vitest"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

/**
 * Контракт публикуемого манифеста (Issues 5b / 13 / 14, категории A2 / K51 / K52).
 *
 * `lib/package.json` — канонический источник: `@semantic-release/exec` бампает именно его
 * (`cd lib && npm version`), а `addPackageJson()` в rollup.config.js копирует его в
 * `dist/package.json` (удаляя только поле `type`). Публикация идёт из `pkgRoot: "dist"`
 * (release.config.cjs). Значит, проверяемые ниже поля попадают ровно в npm-tarball.
 *
 * JSON читаем через fs (а не `import ... from "./package.json"`), чтобы тест не зависел
 * от `resolveJsonModule` в tsconfig и не ломал `vue-tsc --noEmit`. Vitest запускается из
 * корня репозитория, поэтому путь резолвим относительно `process.cwd()`.
 */
const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "lib/package.json"), "utf-8")) as {
  main?: string
  types?: string
  sideEffects?: unknown
  files?: string[]
  engines?: { node?: string }
  dependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

describe("lib/package.json publish contract", () => {
  it("не требует внешнего календаря даже как optional peer", () => {
    for (const manifest of [pkg, JSON.parse(readFileSync("package.json", "utf8"))]) {
      for (const field of ["dependencies", "devDependencies", "peerDependencies", "peerDependenciesMeta"]) {
        expect(manifest[field] ?? {}).not.toHaveProperty("v-calendar")
      }
    }
  })
  it.each([".", "sandbox", "sandbox-nuxt", "docs"])("не устанавливает v-calendar через %s", (dir) => {
    const manifest = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"))
    for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
      expect(manifest[field] ?? {}).not.toHaveProperty("v-calendar")
    }
    const lock = readFileSync(resolve(dir, "pnpm-lock.yaml"), "utf8")
    expect(lock.match(/\bv-calendar(?:@|:)/g)).toBeNull()
  })
  it("marks the package side-effect-free for tree-shaking (Issue 5 — A2)", () => {
    // CSS инжектится в рантайме через lifecycle (onServerPrefetch/onMounted), а не на
    // import-time — поэтому модули чисты и `false` безопасен для tree-shaker'а.
    expect(pkg.sideEffects).toBe(false)
  })

  it("whitelists distributable files and ships sourcemaps (Issue 13/14 — K51/K52)", () => {
    expect(Array.isArray(pkg.files)).toBe(true)
    const files = pkg.files as string[]
    // .map обязателен — без него sourcemaps (sourcemap:true в rollup) не публикуются (Issue 13).
    expect(files).toContain("**/*.map")
    expect(files).toContain("**/*.mjs")
    expect(files).toContain("**/*.d.ts")
    expect(files).toContain("**/package.json")
    // whitelist не должен тащить исходники/тесты в tarball (Issue 14).
    expect(files.some((f) => f.includes(".test."))).toBe(false)
    expect(files).not.toContain("**/*.ts")
    expect(files).not.toContain("**/*.vue")
  })

  it("declares an ESM-only Node floor (Issue 5 — A4, package is type:module / .mjs)", () => {
    expect(pkg.engines?.node).toBeDefined()
    expect(typeof pkg.engines?.node).toBe("string")
  })

  it("keeps ESM entry points intact", () => {
    expect(pkg.main).toBe("./index.mjs")
    expect(pkg.types).toBe("./index.d.ts")
  })

  it("does not declare @floating-ui/vue or @vueuse/core (FixWindow is dependency-free)", () => {
    // Раньше FixWindow тянул @floating-ui/vue + @vueuse/core bare-import'ом → они были
    // обязаны быть в dependencies. Миграция на собственный движок (lib/fixwindow/useFloating.ts
    // + useClickOutside.ts) убрала обе зависимости из рантайма — пакет больше не требует их
    // при чистой установке. Регрессия-guard: они не должны вернуться в dependencies.
    const deps = pkg.dependencies ?? {}
    expect(deps["@floating-ui/vue"]).toBeUndefined()
    expect(deps["@vueuse/core"]).toBeUndefined()
  })
})

/**
 * Контракт зависимостей (Wave 2.1, категории A3 / I44 / K49). Vue-библиотека НЕ должна нести
 * `vue` в `dependencies` — иначе npm может поставить вторую копию Vue у потребителя (ломается
 * provide/inject, reactivity-контексты, plugin-дубли). Тяжёлые single-purpose deps
 * (@vueup/vue-quill / quill / gsap) тянулись ВСЕМИ потребителями даже без
 * TextEditor/Select-анимации → переведены в optional peerDependencies.
 * TextEditor загружает их по запросу, Select работает без gsap. См.
 * texteditor.md Issue 3, nuxt-module.md Issue 4.
 */
describe("lib/package.json dependency contract (Wave 2.1)", () => {
  const deps = pkg.dependencies ?? {}
  const peers = pkg.peerDependencies ?? {}
  const peersMeta = pkg.peerDependenciesMeta ?? {}

  it("declares vue as a REQUIRED peer dependency, not a runtime dependency (A3)", () => {
    expect(deps.vue).toBeUndefined()
    expect(peers.vue).toBeDefined()
    expect(peers.vue).toMatch(/3\.5/)
    // vue — required peer: НЕ помечается optional.
    expect(peersMeta.vue?.optional).not.toBe(true)
  })

  it("moves heavy single-purpose deps to OPTIONAL peers (I44 — bundle bloat)", () => {
    for (const dep of ["@vueup/vue-quill", "quill", "gsap"]) {
      expect(deps[dep], `${dep} must NOT be a runtime dependency`).toBeUndefined()
      expect(peers[dep], `${dep} must be a peer dependency`).toBeDefined()
      expect(peersMeta[dep]?.optional, `${dep} must be optional`).toBe(true)
    }
  })

  it("widens Nuxt peer ranges to support Nuxt 3 + 4 (K49)", () => {
    // Раньше @nuxt/kit/@nuxt/schema были прибиты к ^4.1.2, ломая Nuxt 3 (хотя nuxt: >=3.0.0).
    // Kit резолвится из установленного Nuxt. Peer-диапазон задаёт контракт Nuxt и его типов.
    expect(peers["@nuxt/schema"]).toBe(">=3.0.0")
    expect(peers.nuxt).toBe(">=3.0.0")
    for (const dep of ["@nuxt/schema", "nuxt"]) {
      expect(peersMeta[dep]?.optional, `${dep} must stay optional`).toBe(true)
    }
  })

  it("keeps Nuxt Kit out of a standalone Vue installation (Node 18)", () => {
    expect(deps["@nuxt/kit"]).toBeUndefined()
    expect(pkg.optionalDependencies?.["@nuxt/kit"]).toBeUndefined()
    expect(peers["@nuxt/kit"]).toBeUndefined()
    expect(peersMeta["@nuxt/kit"]).toBeUndefined()
  })

  it("declares every bare runtime import of the Nuxt module as a dependency (Issue 9)", () => {
    // Модуль исполняется в Node на этапе сборки Nuxt: всё, что он импортирует не из `node:` и не из
    // самого fishtvue, обязано приехать вместе с пакетом. Type-only импорты в рантайм не попадают;
    // `#app` — строка шаблона generated-плагина (alias Nuxt-приложения), а не импорт модуля.
    const src = ["nuxt.ts", "nuxtKit.ts", "runtime.ts"]
      .map((file) => readFileSync(resolve(process.cwd(), "lib/module", file), "utf-8"))
      .join("\n")
    const external = [...src.matchAll(/^import\s+(?!type\b)[^"']*from\s+["']([^"']+)["']/gm)]
      .map((m) => m[1])
      .filter((s) => !/^(node:|fishtvue\/|\.|#)/.test(s))
    for (const specifier of external) {
      const name = specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : specifier.split("/")[0]
      expect(deps[name], `${name} is imported by the Nuxt module`).toBeDefined()
    }
  })

  it("keeps core utility deps as runtime dependencies (cn()/dateHandler/Select/Table)", () => {
    // clsx/tailwind-merge (→ cn()), date-fns (→ dateHandler), lodash-es (Select/Table) —
    // always-imported core; перевод в optional ухудшил бы DX без выигрыша по bundle.
    for (const dep of ["clsx", "tailwind-merge", "date-fns", "lodash-es"]) {
      expect(deps[dep], `${dep} must remain a runtime dependency`).toBeDefined()
    }
  })
})

/**
 * Вложенный `lib/module/package.json` — источник bare-субпути `fishtvue/module`: `buildRootExports()`
 * берёт из него `module || main` и пишет в корневую `exports`-карту как есть. До 1.0.2 там стоял
 * `./nuxt.mjs`, а rollup выпускал `module/index.mjs` — карта указывала на несуществующий файл, и
 * `import("fishtvue/module")` в pure Node падал `ERR_MODULE_NOT_FOUND`. Nuxt маскировал ошибку
 * перебором суффиксов (`module/index`). Проверяем по исходникам, без `dist/`: тест идёт и в CI.
 */
describe("lib/module/package.json entry (nuxt-module.md Issue 10)", () => {
  it("points at the file rollup emits for the Nuxt module", () => {
    const rollup = readFileSync(resolve(process.cwd(), "lib/rollup.config.js"), "utf-8")
    const out = rollup.match(/addEntry\("module",\s*"nuxt\.ts",\s*"([^"]+)"\)/)?.[1]
    expect(out, "addEntry для lib/module/nuxt.ts не найден в rollup.config.js").toBeDefined()
    const sub = JSON.parse(readFileSync(resolve(process.cwd(), "lib/module/package.json"), "utf-8")) as {
      main?: string
      module?: string
    }
    expect(sub.main).toBe(`./${out}.mjs`)
    expect(sub.module).toBe(`./${out}.mjs`)
  })
})

/**
 * Контракт корневой `exports`-карты (Issue 5c-b / A4-5). Карта генерируется build-step'ом
 * (`buildRootExports()` в rollup.config.js) из выходов rollup, поэтому проверяем по
 * `dist/package.json` — но ТОЛЬКО если сборка присутствует (иначе skip, чтобы `pnpm test`
 * без `lib:build` не падал). В CI файл прогоняется второй раз после `lib:build` (шаг «Publish
 * contract on built dist»). Полная проверка резолва — отдельным `npm pack` + import-смоком.
 */
const distPkgPath = resolve(process.cwd(), "dist/package.json")
const hasDist = existsSync(distPkgPath)
describe.skipIf(!hasDist)("dist/package.json root exports map (Issue 5c-b)", () => {
  const dist = hasDist
    ? (JSON.parse(readFileSync(distPkgPath, "utf-8")) as { exports?: Record<string, any> })
    : { exports: undefined }
  const exp = dist.exports ?? {}

  it("exposes root + package.json conditions", () => {
    expect(exp["."]).toMatchObject({ types: "./index.d.ts", import: "./index.mjs" })
    expect(exp["./package.json"]).toBe("./package.json")
  })

  it("maps component bare subpaths to lowercase .mjs + PascalCase .d.ts", () => {
    // ключевой обход обструкции: `./table` → import lowercase, types PascalCase.
    expect(exp["./table"]).toMatchObject({ types: "./table/Table.d.ts", import: "./table/table.mjs" })
    expect(exp["./menu"]).toMatchObject({ types: "./menu/Menu.d.ts", import: "./menu/menu.mjs" })
    expect(exp["./config"]).toMatchObject({ import: "./config/config.mjs" })
  })

  it("keeps explicit deep .mjs (self-referential) + extensionless util subpaths resolvable", () => {
    expect(exp["./table/table.mjs"]).toMatchObject({ import: "./table/table.mjs" })
    expect(exp["./menu/menu.mjs"]).toMatchObject({ import: "./menu/menu.mjs" })
    expect(exp["./utils/domHandler"]).toMatchObject({ import: "./utils/domHandler.mjs" })
    expect(exp["./*/package.json"]).toBe("./*/package.json")
  })

  it("resolves fishtvue/module to the emitted Nuxt module entry (nuxt-module.md Issue 10)", () => {
    expect(exp["./module"]).toMatchObject({ types: "./module/index.d.ts", import: "./module/index.mjs" })
  })

  it("публикует Calendar, DatePicker и TimePicker без прежнего движка", () => {
    const dist = resolve(process.cwd(), "dist")
    const manifest = JSON.parse(readFileSync(resolve(dist, "package.json"), "utf8"))
    for (const entry of ["./calendar", "./date-picker", "./time-picker", "./utils/calendarHandler"]) {
      for (const field of ["import", "types"]) {
        const body = readFileSync(resolve(dist, manifest.exports[entry][field]), "utf8")
        expect(body).not.toContain("v-calendar")
      }
    }
  })

  it("points every concrete export target at a file that exists in dist (Issue 10)", () => {
    // Спот-чеки выше не ловят «карта ссылается на файл, которого нет в tarball» — именно так в 1.0.1
    // уехал `./module/nuxt.mjs`. Wildcard-цели (`./*/package.json`) проверить поштучно нельзя — пропускаем.
    const targets = new Set<string>()
    const collect = (value: unknown) => {
      if (typeof value === "string") targets.add(value)
      else if (value && typeof value === "object") Object.values(value).forEach(collect)
    }
    Object.values(exp).forEach(collect)
    const missing = [...targets].filter((t) => !t.includes("*") && !existsSync(resolve(process.cwd(), "dist", t)))
    expect(missing).toEqual([])
  })

  // A4-5 (loading.md Issue 5). Loading — ЕДИНСТВЕННЫЙ компонент, чей runtime делает глубокий
  // динамический `import("./epic/*.mjs")` / `import("./svg/*.mjs")` (126 lazy-вариаций, см.
  // addLoadingVariants() + .vue→.mjs rewrite в rollup.config.js). В pure Node ESM эти чанки
  // резолвятся ТОЛЬКО через identity-entry в exports-карте — generic-спот-чеки выше (table/menu/
  // config/utils) этого deep-chunk-кейса не покрывают. Guard ломается, если buildRootExports()
  // перестанет эмитить per-`.mjs` identity-entry (тогда Loading молча сломается у потребителя).
  it("covers fishtvue/loading bare subpath + its lazy epic/svg chunks (A4-5)", () => {
    expect(exp["./loading"]).toMatchObject({ types: "./loading/Loading.d.ts", import: "./loading/loading.mjs" })

    for (const variant of ["epic", "svg"] as const) {
      const keys = Object.keys(exp)
      const identity = keys.filter((k) => new RegExp(`^\\./loading/${variant}/[^/]+\\.mjs$`).test(k))
      expect(identity.length, `expected ≥1 lazy ${variant} chunk identity entry`).toBeGreaterThan(0)
      // каждый identity-чанк имеет парный extensionless субпуть (`fishtvue/loading/epic/Foo`)
      for (const id of identity) {
        const noExt = id.slice(0, -4)
        expect(exp[noExt], `missing extensionless entry for ${id}`).toBeDefined()
        expect(exp[id]).toMatchObject({ import: id })
      }
    }
  })
})

/**
 * Паритет корневых barrel'ов: `lib/index.ts` (рантайм, entry сборки `index.mjs`) и
 * `lib/index.d.ts` (типы, `package.json.types`). Два файла пишутся руками и обязаны отдавать
 * одинаковый набор имён: потребитель делает один `import { X } from "fishtvue"` и получает
 * значение из первого, тип — из второго.
 *
 * Ничем не проверявшийся дрейф уже случался: `VirtualScroller` присутствовал в `index.ts`
 * и отсутствовал в `index.d.ts` — компонент импортировался, но был `any` у TS-потребителя.
 * `nuxt.test.ts` сверяет регистрацию модуля только с рантайм-barrel'ом, типовой не смотрел никто.
 *
 * Сравниваем по двум осям: спецификаторы `export * from "…"` (через них едут props/slots/emits-типы)
 * и имена `export { default as X }` (сами компоненты).
 */
describe("корневой barrel: index.ts ↔ index.d.ts", () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf-8")
  const starSpecifiers = (src: string) => [...src.matchAll(/^export \* from "([^"]+)"/gm)].map((m) => m[1]).sort()
  const defaultNames = (src: string) =>
    [...src.matchAll(/^export \{ default as (\w+) \} from "([^"]+)"/gm)].map((m) => `${m[1]} ← ${m[2]}`).sort()

  const runtime = read("lib/index.ts")
  const types = read("lib/index.d.ts")

  it("реэкспортирует одни и те же модули (`export *`)", () => {
    expect(starSpecifiers(types)).toEqual(starSpecifiers(runtime))
  })

  it("отдаёт одни и те же компоненты под одними и теми же именами", () => {
    expect(defaultNames(types)).toEqual(defaultNames(runtime))
  })

  /**
   * Обратная сторона: barrel должен покрывать все компоненты библиотеки. Инфра-подпакеты
   * (component/locale/module/plugins/theme/utils) в barrel не входят намеренно — у них свои
   * subpath'ы; список держим явным, чтобы новый инфра-каталог не проскочил как «забытый компонент».
   */
  it("покрывает каждый компонентный подпакет lib/", () => {
    const INFRA = new Set(["component", "locale", "module", "plugins", "theme", "utils"])
    const dirs = readdirSync(resolve(process.cwd(), "lib"), { withFileTypes: true })
      .filter(
        (e) =>
          e.isDirectory() && !INFRA.has(e.name) && existsSync(resolve(process.cwd(), "lib", e.name, "package.json"))
      )
      .map((e) => e.name)
      .sort()
    const exported = starSpecifiers(runtime)
      .filter((s) => s.startsWith("fishtvue/"))
      .map((s) => s.slice("fishtvue/".length))
      .sort()
    expect(exported).toEqual(dirs)
  })
})
