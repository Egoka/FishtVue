import assert from "node:assert/strict"
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parse, compileScript, compileTemplate } from "vue/compiler-sfc"
import ts from "typescript"

const root = fileURLToPath(new URL("../", import.meta.url))
const read = (path) => readFileSync(root + path, "utf8")
const paths = (folder) => readdirSync(root + folder, { recursive: true }).map((f) => folder + "/" + f)
const issues = []
const contracts = new Map()
const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(root + "../tsconfig.json", ts.sys.readFile).config,
  ts.sys,
  root + ".."
)
const files = paths("../lib").filter((f) => /\/[^/]+\/[A-Z]\w+\.d\.ts$/.test(f))
const program = ts.createProgram(
  files.map((f) => root + f),
  config.options
)
const checker = program.getTypeChecker()
for (const path of files) {
  const name = path.split("/").pop().split(".")[0]
  const file = program.getSourceFile(root + path)
  const symbol = file?.symbol && checker.getExportsOfModule(file.symbol).find((s) => s.name === name + "Props")
  if (symbol)
    contracts.set(
      name,
      new Set(
        checker
          .getDeclaredTypeOfSymbol(symbol)
          .getProperties()
          .map((p) => p.name)
      )
    )
}
assert.ok(contracts.has("Button") && contracts.has("Table") && contracts.has("Textarea"))
const nested = new Map()
const api = new Map()
for (const path of files) {
  const name = path.split("/").pop().split(".")[0]
  if (!contracts.has(name)) continue
  const symbols = checker.getExportsOfModule(program.getSourceFile(root + path).symbol)
  for (const sym of symbols) {
    if (
      /^(Table(Toolbar|Sort|Filter|Grouping|Pagination|Column|Summary)|Menu(Data|GroupData|ItemData|Separator|FixWindowProps)|Panel)$/.test(
        sym.name
      )
    )
      nested.set(
        sym.name,
        new Set(
          checker
            .getDeclaredTypeOfSymbol(sym)
            .getProperties()
            .map((p) => p.name)
        )
      )
  }
  const sections = {}
  for (const section of ["Props", "Emits", "Slots", "Expose"]) {
    const symbol = symbols.find((s) => s.name === name + section)
    if (!symbol) continue
    const type = checker.getDeclaredTypeOfSymbol(symbol)
    sections[section] =
      section === "Emits"
        ? type.getCallSignatures().map((sig) => {
            const event = sig.getParameters()[0]
            return checker.getTypeOfSymbolAtLocation(event, event.valueDeclaration).value
          })
        : type.getProperties().map((p) => p.name)
  }
  api.set(name.toLowerCase(), sections)
}
function checkAPI(path, s) {
  const slug = path
    .split("/")
    .at(-2)
    .replace(/^\d+\./, "")
    .replaceAll("-", "")
    .replace(/^layout$/, "inputlayout")
  const sections = api.get(slug)
  if (!sections) {
    issues.push(path + " unknown component")
    return
  }
  let mode, subtype
  const seen = new Set()
  for (const line of s.split("\n")) {
    const id = line.match(/^<h2 id="(\w+)"/)?.[1] ?? line.match(/^## (.+)/)?.[1]
    const heading = line.match(/^### (\w+)/)?.[1] ?? line.match(/^<h3 [^>]+>(\w+)<\/h3>/)?.[1]
    if (id || /^### |^<h3/.test(line)) subtype = nested.get(heading)
    if (subtype && line.startsWith("|")) {
      const field = line.split("|")[1].match(/`(\w+)`/)?.[1]
      if (field && !subtype.has(field)) issues.push(path + " unknown nested property " + field)
    }
    if (id)
      mode = { Пропсы: "props", События: "emits", Слоты: "slots", "Публичные методы": "expose" }[id] ?? id.toLowerCase()
    const section = Object.keys(sections).find((key) => key.toLowerCase() === mode)
    if (!section) continue
    if (/^### |^<h3/.test(line) && !["calendar", "datepicker", "timepicker"].includes(slug)) mode = undefined
    if (!mode || !line.startsWith("|")) continue
    for (const m of line.split("|")[1].matchAll(/`([^`]+)`/g)) {
      const name = m[1].split("(")[0].replace(/^#/, "")
      if (!sections[section].includes(name)) issues.push(path + " " + section + "." + name)
      seen.add(section + "." + name)
    }
  }
  for (const [section, names] of Object.entries(sections))
    for (const name of names) {
      if (
        !seen.has(section + "." + name) &&
        !(section === "Expose" && name.startsWith("component") && s.includes("`" + name + "`"))
      )
        issues.push(path + " missing " + section + "." + name)
    }
}

function checkTemplate(source, file) {
  const visit = (node) => {
    if (node.tag === "Aria") issues.push(file + " <Aria>")
    if (contracts.has(node.tag))
      for (const p of node.props) {
        const attr = p.type === 6 ? p.name : p.name === "bind" && p.arg?.isStatic ? p.arg.content : ""
        if (!attr || /^(class|style|ref|key|id|ref_for|tabindex|role|aria-.*|data-.*)$/.test(attr)) continue
        const name = attr.replace(/-([a-z])/g, (_, s) => s.toUpperCase())
        if (!contracts.get(node.tag).has(name)) issues.push(file + ":" + p.loc.start.line + " " + node.tag + "." + name)
      }
    node.children?.forEach?.(visit)
    node.branches?.forEach(visit)
  }
  try {
    const r = compileTemplate({
      source,
      filename: file,
      id: "docs",
      compilerOptions: { expressionPlugins: ["typescript"] }
    })
    for (const e of r.errors) issues.push(file + " " + e.message)
    visit(r.ast)
  } catch (e) {
    issues.push(file + " " + e.message)
  }
}
const pages = paths("content").filter((f) => f.endsWith(".md"))
const demos = [...paths("components"), ...paths("pages"), ...paths("layouts"), "app.vue"].filter((f) =>
  f.endsWith(".vue")
)
for (const f of demos) checkTemplate(parse(read(f)).descriptor.template?.content ?? "", f)
const examples = []
let count = 0
for (const f of pages) {
  const s = read(f)
  if (f.endsWith("api.md")) checkAPI(f, s)
  if (!pages.includes(f.replace(/^content\/(en|ru)\//, (_, l) => "content/" + (l === "en" ? "ru" : "en") + "/")))
    issues.push(f + " missing translation")
  for (const m of s.matchAll(/^```(vue|html|ts|typescript|js)\b[^\n]*\n([\s\S]*?)^```/gm)) {
    count++
    const code = m[2],
      id = f + ":" + s.slice(0, m.index).split("\n").length
    if (/@fishtvue\/themes|fishtvue\/button\/Button.vue|lib\/alert\/Alert/.test(code)) issues.push(id + " import")
    if (/^(vue|html)$/.test(m[1])) {
      if (/<script[ >]/.test(code)) {
        const { descriptor, errors } = parse(code)
        for (const error of errors) issues.push(id + " " + error.message)
        if (descriptor.scriptSetup || descriptor.script) {
          try {
            compileScript(descriptor, { id: "docs" })
          } catch (error) {
            issues.push(id + " " + error.message)
          }
        }
        if (descriptor.template) {
          checkTemplate(descriptor.template.content, id)
          if (descriptor.scriptSetup || descriptor.script) {
            const data = s.slice(m.index + m[0].length).match(/^\s*```ts \[data\.ts\]\s*\n([\s\S]*?)^```/m)?.[1]
            examples.push({ id, code, data: code.includes('"./data"') ? data : undefined })
          }
        }
      } else checkTemplate(code, id)
    } else {
      if (/^import |defineNuxtConfig\(/m.test(code)) examples.push({ id, code, script: true })
      for (const diag of ts.createSourceFile(id + ".ts", code, ts.ScriptTarget.Latest).parseDiagnostics)
        issues.push(id + " " + diag.messageText)
    }
  }
}
// Изолируем каждый полный SFC вместе с соседним data.ts. Используем те же типы Nuxt, что и у сайта.
assert.ok(examples.length > 0)
const folder = mkdtempSync(root + ".nuxt/check-examples-")
try {
  for (const [index, { code, data, script }] of examples.entries()) {
    const dir = folder + "/" + index
    mkdirSync(dir)
    if (script) {
      // Для выдержек из main.ts даём уже созданный экземпляр приложения.
      const prefix =
        code.includes("app.use(") && !code.includes("createApp(") ? 'declare const app: import("vue").App\n' : ""
      if (code.includes("./App.vue")) writeFileSync(dir + "/App.vue", "<template><div /></template>")
      writeFileSync(dir + "/Example.ts", prefix + code)
    } else writeFileSync(dir + "/Example.vue", code)
    if (data) writeFileSync(dir + "/data.ts", data)
  }
  writeFileSync(
    folder + "/tsconfig.json",
    JSON.stringify({
      extends: "../../tsconfig.strict.json",
      include: ["./*/*.vue", "./*/*.ts", "../nuxt.d.ts"],
      exclude: []
    })
  )
  const result = spawnSync(
    process.execPath,
    [root + "../node_modules/vue-tsc/bin/vue-tsc.js", "--noEmit", "--pretty", "false", "-p", folder + "/tsconfig.json"],
    { cwd: root, encoding: "utf8" }
  )
  if (result.error) throw result.error
  if (result.status !== 0)
    issues.push(
      (result.stdout + result.stderr || "vue-tsc: " + result.status).replace(
        /\.nuxt\/check-examples-[^/]+\/(\d+)\//g,
        (_, n) => examples[Number(n)].id + " "
      )
    )
} finally {
  rmSync(folder, { recursive: true, force: true })
}
console.log({
  pages: pages.length,
  demos: demos.length,
  count,
  sfc: examples.filter((e) => !e.script).length,
  scripts: examples.filter((e) => e.script).length,
  issues: issues.length
})
if (issues.length) {
  console.error(issues.join("\n"))
  process.exitCode = 1
}
