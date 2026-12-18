import { readFileSync } from "node:fs"
import { join } from "node:path"
import { spawn } from "node:child_process"
import { playground, repo } from "./playgrounds.mjs"

const [app, action, mode, ...args] = process.argv.slice(2)
const children = new Set()
let stopping = false
function stop() {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"])
    else process.kill(-child.pid, "SIGTERM")
  }
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
function run(command, options, env = {}, cwd = repo) {
  // npm_execpath указывает на pnpm.cjs, поэтому аргументы передаются без shell и в Windows.
  if (command === "pnpm" && process.env.npm_execpath) {
    options = [process.env.npm_execpath, ...options]
    command = process.execPath
  }
  const child = spawn(command, options, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...env },
    detached: process.platform !== "win32",
    shell: process.platform === "win32" && command === "pnpm"
  })
  children.add(child)
  child.on("exit", (code, signal) => {
    children.delete(child)
    if (!stopping && (code || signal)) process.exitCode = code || 1
    if (mode === "compare") stop()
  })
}

if (app === "e2e") {
  run("pnpm", ["exec", "playwright", "test", ...args], { E2E_APP: action, E2E_MODE: mode })
} else {
  const targets = (mode === "compare" ? ["local", "npm"] : [mode]).map((source) => playground(app, source))
  for (const { dir, port, root, info, source } of targets) {
    const listen = mode === "compare" ? port : Number(process.env.PORT) || port
    console.log("[FishtVue]", source, info.version, root, "http://localhost:" + listen)
    if (app === "nuxt" && action === "preview") {
      run(process.execPath, [join(dir, ".output", source, "server/index.mjs")], {
        PORT: String(listen),
        HOST: "localhost"
      })
      continue
    }
    const env = { FISHTVUE_SOURCE: source, PORT: String(listen) }
    if (action === "dev" || action === "preview") {
      // Запускаем сами серверы, чтобы Ctrl+C не прерывал родительский pnpm install/run.
      const tool = app === "nuxt" ? "nuxt" : "vite"
      const pkg = join(dir, "node_modules", tool)
      const { bin } = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"))
      const flags = app === "nuxt" ? ["dev", "--port", String(listen)] : action === "preview" ? ["preview"] : []
      run(process.execPath, [join(pkg, bin[tool]), ...flags, ...args], env, dir)
    } else {
      run("pnpm", ["--dir", dir, action, ...args], env)
    }
  }
}
