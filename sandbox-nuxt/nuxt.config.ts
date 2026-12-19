// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"

import { createJiti } from "jiti"
import { createRequire } from "node:module"
import { join } from "node:path"
import { playground, sourceEntry, lib, names, repo } from "../scripts/playgrounds.mjs"
const env = playground("nuxt")
const demoDependencies = ["@vueuse/core", "p5i"]

function localModule() {
  // Модуль выполняется раньше Vite. Для его imports используем тот же lib/ и kit приложения.
  const jiti = createJiti(import.meta.url, {
    alias: { fishtvue: lib, "@nuxt/kit": createRequire(import.meta.url).resolve("@nuxt/kit") }
  })
  return jiti(join(lib, "module/runtime.ts")).createFishtVueModule(sourceEntry)
}
export default defineNuxtConfig({
  alias: { "@playground": join(repo, "playground/shared") },
  buildDir: ".nuxt/" + env.cacheKey,
  runtimeConfig: { public: { playground: env.info } },
  devServer: { port: Number(process.env.PORT) || env.port },
  typescript: {
    tsConfig: {
      compilerOptions: {
        paths: env.local
          ? {
              fishtvue: [join(lib, "index.ts")],
              "fishtvue/*": [join(lib, "*")],
              "@playground/*": [join(repo, "playground/shared/*")],
              "@vueuse/core": [join(env.dir, "node_modules/@vueuse/core")]
            }
          : {
              fishtvue: [join(env.root, "index.d.ts")],
              "fishtvue/*": [join(env.root, "*")],
              "@playground/*": [join(repo, "playground/shared/*")],
              "@vueuse/core": [join(env.dir, "node_modules/@vueuse/core")]
            }
      }
    }
  },

  modules: ["@nuxtjs/color-mode", env.local ? localModule() : "fishtvue/module"],
  colorMode: {
    preference: "system", // default value of $colorMode.preference
    fallback: "light", // fallback value if not system preference found
    hid: "nuxt-color-mode-script",
    globalName: "__NUXT_COLOR_MODE__",
    componentName: "ColorScheme",
    classPrefix: "",
    classSuffix: "",
    storage: "localStorage", // or 'sessionStorage' or 'cookie'
    storageKey: "nuxt-color-mode"
  },
  compatibilityDate: "2024-11-01",
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  vite: {
    // Nuxt загружает страницы лениво. Оптимизируем config и компоненты одним проходом,
    // чтобы Vite не менял URL уже запрошенных модулей при открытии первой страницы.
    optimizeDeps: env.local
      ? { entries: [join(lib, "index.ts")], include: demoDependencies }
      : {
          include: [
            ...Array.from(names.keys())
              .filter((key) => env.manifest.exports["./" + key])
              .map((key) => "fishtvue/" + key),
            // Главная страница может открыться параллельно с первым сценарием компонента.
            ...demoDependencies,
            "tailwind-merge",
            "clsx",
            // Без предварительной сборки этих зависимостей браузер делает тысячи запросов.
            "fishtvue > @heroicons/vue/20/solid",
            "fishtvue > @heroicons/vue/24/solid",
            "fishtvue > @heroicons/vue/24/outline",
            "fishtvue > date-fns",
            "fishtvue > date-fns/locale",
            "fishtvue > lodash-es"
          ]
        },
    cacheDir: "node_modules/.vite-" + env.cacheKey,
    server: { fs: { allow: [repo] } },
    resolve: {
      dedupe: ["vue", "nuxt", "fishtvue"],
      alias: [...env.alias, { find: /^@playground(?:\/|$)/, replacement: join(repo, "playground/shared") + "/" }]
    },
    plugins: [tailwindcss(), env.guard] as NonNullable<import("nuxt/schema").NuxtConfig["vite"]>["plugins"],
    build: {
      sourcemap: false
    }
  },
  nitro: {
    // Nitro очищает output при старте dev. Сохраняем обе production-сборки для preview.
    output: {
      dir: join(env.dir, ".output", process.env.NODE_ENV === "development" ? "dev-" + env.cacheKey : env.cacheKey)
    },
    prerender: {
      routes: ["/"],
      crawlLinks: true
    }
  }
})
