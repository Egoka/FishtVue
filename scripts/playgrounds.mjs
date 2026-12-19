import { existsSync, readFileSync, realpathSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

export const repo = fileURLToPath(new URL("../", import.meta.url))
export const lib = join(repo, "lib")
const ports = { vue: 5173, nuxt: 3000 }

// Тот же список публичных компонентов, что проверяется в lib/module/nuxt.test.ts.
export const names = new Map(
  Array.from(
    readFileSync(join(lib, "index.ts"), "utf8").matchAll(/export \{ default as (\w+) \} from "fishtvue\/([\w-]+)"/g),
    ([, name, key]) => [key, name]
  )
)

export function sourceEntry(subpath) {
  const name = subpath.replace(/\.mjs$/, "")
  const base = join(lib, name)
  const candidates = [
    join(base, "index.ts"),
    join(base, names.get(name) + ".vue"),
    base + ".ts",
    base + ".vue",
    join(base, "Utils.ts"),
    join(base, "Plugins.ts")
  ]
  if (name === "module") return join(base, "nuxt.ts")
  const path = candidates.find(existsSync)
  if (!path) throw new Error("Нет исходника для fishtvue/" + subpath)
  return path
}

export function playground(app, source = process.env.FISHTVUE_SOURCE ?? "local") {
  if (!["local", "npm"].includes(source)) throw new Error("FISHTVUE_SOURCE должен быть local или npm")
  const local = source === "local"
  const dir = join(repo, app === "vue" ? "sandbox" : "sandbox-nuxt")
  const root = realpathSync(local ? lib : join(dir, "node_modules/fishtvue"))
  if (!local && root === lib) throw new Error("Вместо npm-пакета установлена ссылка на lib")
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
  const port = ports[app] + Number(!local)
  const otherPort = ports[app] + Number(local)
  const alias = local
    ? [
        ...[...names.keys(), "component", "utils", "theme", "locale", "plugins", "module"].map((key) => ({
          find: new RegExp("^fishtvue/" + key + "$"),
          replacement: sourceEntry(key)
        })),
        { find: /^fishtvue$/, replacement: join(lib, "index.ts") },
        { find: "fishtvue", replacement: lib }
      ]
    : []
  const cacheKey = process.env.FISHTVUE_E2E === "1" ? "e2e-" + source : source
  const info = { source, version: manifest.version, otherPort }
  const guard = {
    name: "fishtvue-source",
    enforce: "pre",
    transform(_, id) {
      const file = id.split("?")[0].replaceAll("\\", "/")
      if (local ? file.includes("/node_modules/fishtvue/") : file.startsWith(lib.replaceAll("\\", "/") + "/"))
        this.error("Смешаны источники FishtVue (" + source + "): " + file)
    }
  }
  return { dir, cacheKey, root, manifest, port, otherPort, alias, guard, info, source, local }
}
