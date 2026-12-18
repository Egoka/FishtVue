// strictTemplates проверяет файлы приложений. У исходников lib/ собственный typecheck.
import { spawnSync } from "node:child_process"

const npm = process.env.FISHTVUE_SOURCE === "npm"
const project = npm ? "tsconfig.npm.json" : "tsconfig.json"
const LIB_PREFIX = "../lib/"
const res = spawnSync("vue-tsc", ["-p", project, "--noEmit", "--pretty", "false"], {
  cwd: process.cwd(),
  encoding: "utf-8",
  shell: process.platform === "win32"
})

if (res.error) {
  console.error(res.error.message)
  process.exit(1)
}

const lines = `${res.stdout ?? ""}${res.stderr ?? ""}`.split("\n")
const isError = (l) => / error TS\d+: /.test(l)
const ours = lines.filter((l) => isError(l) && (npm || !l.replaceAll("\\", "/").startsWith(LIB_PREFIX)))
const skipped = lines.filter((l) => isError(l) && l.replaceAll("\\", "/").startsWith(LIB_PREFIX)).length

if (res.status !== 0 && !ours.length && !skipped) {
  console.error(lines.join("\n"))
  process.exit(1)
}
if (ours.length) {
  console.error(ours.join("\n"))
  console.error(`\n${ours.length} ошибок в песочнице.`)
  if (skipped) console.error(`(${skipped} ошибок в lib/ пропущено — вне объёма песочницы.)`)
  process.exit(1)
}

console.log(`Типы песочницы чисты.${skipped ? ` (${skipped} ошибок в lib/ пропущено.)` : ""}`)
