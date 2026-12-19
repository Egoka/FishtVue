// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"

import { createJiti } from "jiti"
import { createRequire } from "node:module"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { playground, sourceEntry, lib, names, repo } from "../scripts/playgrounds.mjs"
const env = playground("nuxt")

function localModule() {
  // Модуль выполняется раньше Vite. Для его imports используем тот же lib/ и kit приложения.
  const jiti = createJiti(import.meta.url, {
    alias: { fishtvue: lib, "@nuxt/kit": createRequire(import.meta.url).resolve("@nuxt/kit") }
  })
  return jiti(join(lib, "module/runtime.ts")).createFishtVueModule(sourceEntry)
}
export default defineNuxtConfig({
  // Серверы local и npm генерируют разные buildDir. Файлы соседней сборки
  // не должны вызывать повторную генерацию middleware и перезагрузку страницы.
  ignore: [".nuxt/**", ".output/**"],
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
  // В local-режиме исходники lib/ и песочница используют один экземпляр Iconify.
  alias: {
    "@playground": join(repo, "playground/shared"),
    ...(env.local ? { "@iconify/vue": fileURLToPath(import.meta.resolve("@iconify/vue")) } : {})
  },
  vite: {
    // Nuxt загружает страницы лениво. Оптимизируем config и компоненты одним проходом,
    // чтобы Vite не менял URL уже запрошенных модулей при открытии первой страницы.
    optimizeDeps: env.local
      ? { entries: [join(lib, "index.ts")], include: ["tailwind-merge"] }
      : {
          include: [
            ...Array.from(names.keys())
              .filter((key) => env.manifest.exports["./" + key])
              .map((key) => "fishtvue/" + key),
            // Главная страница может открыться параллельно с первым сценарием компонента.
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
    server: { fs: { allow: [repo] }, watch: { ignored: ["**/.nuxt/**", "**/.output/**"] } },
    // В local клиент и SSR должны использовать одну версию обработчика классов.
    resolve: {
      dedupe: ["vue", "nuxt", "fishtvue", "tailwind-merge"],
      alias: [...env.alias, { find: /^@playground(?:\/|$)/, replacement: join(repo, "playground/shared") + "/" }]
    },
    ssr: { noExternal: ["tailwind-merge", "@iconify/vue"] },
    plugins: [
      tailwindcss(),
      env.guard,
      {
        name: "nuxt-css-dev-sourcemap",
        config(config) {
          // Nuxt 4.7 передаёт флаг sourcemap в старом формате Vite.
          const css = config.css
          if (css?.devSourcemap === undefined) return
          const sourcemap = config.dev?.sourcemap
          const legacy = css.devSourcemap
          delete css.devSourcemap
          if (typeof sourcemap === "boolean" || sourcemap?.css !== undefined) return
          return { dev: { sourcemap: { ...sourcemap, css: legacy } } }
        }
      }
    ] as NonNullable<import("nuxt/schema").NuxtConfig["vite"]>["plugins"],
    build: {
      // Отдельный chunk Button сохраняет динамические границы Loading и FixWindow.
      // Общие функции календаря используются и в демо, и в сценариях E2E.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "dates", test: /[\\/]date-fns[\\/]/ },
              { name: "fishtvue-button", test: /[\\/]button[\\/]/, includeDependenciesRecursively: false }
            ]
          }
        }
      },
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
