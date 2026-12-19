import { Buffer } from "node:buffer"
import assert from "node:assert/strict"
import { parse, compileScript, compileTemplate } from "vue/compiler-sfc"
import { readFileSync } from "node:fs"
import ts from "typescript"
const sourceFile = readFileSync(new URL("../utils/generateExample.ts", import.meta.url), "utf8")
const js = ts.transpileModule(sourceFile, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
}).outputText
const { generateExample } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"))

const tricky = `"It's <safe> & </script>"`
const props = {
  label: tricky,
  options: [{ name: tricky }],
  classes: { control: tricky },
  searchable: false,
  maxVisible: 2
}
const source = generateExample("Select", props)
assert.ok(!source.includes("&quot;name&quot;"))
const { descriptor, errors } = parse(source)
assert.deepEqual(errors, [])
const script = compileScript(descriptor, { id: "demo" })
const template = compileTemplate({
  id: "demo",
  filename: "Demo.vue",
  source: descriptor.template.content,
  compilerOptions: { bindingMetadata: script.bindings }
})
assert.deepEqual(template.errors, [])
// Проверяем значения после обработки HTML и выражений компилятором Vue.
const vue = await import("vue")
const component = Function(script.content.replace("export default", "return"))()
const state = component.setup({}, { expose() {} })
const render = vue.compile(descriptor.template.content, { isCustomElement: () => true })
assert.deepEqual(render(state, []).props, props)
assert.equal(generateExample("Button", {}), "<Button>Button</Button>")
