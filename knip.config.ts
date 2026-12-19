import { existsSync, readdirSync } from "node:fs"
import type { KnipConfig } from "knip"

// До сборки файлы .mjs из package.json ещё не существуют.
// Повторяем выбор Rollup между index.ts и одноимённым SFC.
const paths: Record<string, string[]> = {
  fishtvue: ["./lib/index.ts"],
  "fishtvue/*": ["./lib/*"],
  "fishtvue/utils": ["./lib/utils/Utils.ts"],
  "fishtvue/plugins": ["./lib/plugins/Plugins.ts"],
  "fishtvue/module": ["./lib/module/nuxt.ts"]
}
for (const dir of readdirSync("lib", { withFileTypes: true })) {
  if (!dir.isDirectory()) continue
  const root = `./lib/${dir.name}`
  if (!existsSync(`${root}/package.json`)) continue
  const file = existsSync(`${root}/index.ts`)
    ? "index.ts"
    : readdirSync(root).find((name) => name.toLowerCase() === `${dir.name.replaceAll("-", "")}.vue`)
  if (file) paths[`fishtvue/${dir.name}`] = [`${root}/${file}`]
}

export default {
  paths,
  entry: [
    "lib/index{,.d}.ts!",
    "lib/{component,config,locale,theme}/index.ts!",
    "lib/{module,plugins}/nuxt.ts!",
    "lib/plugins/Plugins.ts!",
    "lib/theme/{primitive,semantic,uno,themes/*}.ts!",
    "lib/utils/{*Handler,uniqueCollection,Utils}.ts!",
    "lib/loading/{svg,epic}/*.vue!",
    "lib/rollup.config.js",
    ".tests/setup/*.ts"
  ],
  project: ["lib/**/*.{ts,vue}!", "!lib/**/*.test.ts!", "!lib/theme/unoStyle/test-helpers*.ts!", ".tests/**/*.ts"],
  // Читаем импорты Rollup статически через entry. Выполнение конфига изменяет dist.
  rollup: false,
  // Корень содержит библиотеку. Nuxt-приложения устанавливают зависимости отдельно.
  nuxt: false,
  eslint: { config: ["eslint.config.js"] },
  // Команды из pnpm --dir docs и pnpm --dir sandbox.
  ignoreBinaries: ["build", "dev", "preview", "generate"],
  // Имена плагинов заданы строками в lib/rollup.config.js и release.config.cjs.
  ignoreDependencies: [
    "@babel/preset-env",
    // Совмещаем peer компилятора в Nuxt с версией Vue из корневого lockfile.
    "@vue/compiler-sfc",
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/npm",
    "@semantic-release/github"
  ],
  ignoreExportsUsedInFile: true
} satisfies KnipConfig
