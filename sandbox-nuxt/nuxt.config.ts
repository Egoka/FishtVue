// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"

import { createJiti } from "jiti"
import { createRequire } from "node:module"
import { join } from "node:path"
import { playground, sourceEntry, lib, repo } from "../scripts/playgrounds.mjs"
const env = playground("nuxt")
function localModule() {
  // Модуль выполняется раньше Vite. Для его imports используем тот же lib/ и kit приложения.
  const jiti = createJiti(import.meta.url, {
    alias: { fishtvue: lib, "@nuxt/kit": createRequire(import.meta.url).resolve("@nuxt/kit") }
  })
  return jiti(join(lib, "module/runtime.ts")).createFishtVueModule(sourceEntry)
}
export default defineNuxtConfig({
  buildDir: ".nuxt/" + env.cacheKey,
  runtimeConfig: { public: { playground: env.info } },
  devServer: { port: Number(process.env.PORT) || env.port },
  typescript: {
    tsConfig: {
      compilerOptions: {
        paths: env.local
          ? { fishtvue: [join(lib, "index.ts")], "fishtvue/*": [join(lib, "*")] }
          : { "fishtvue/*": [join(env.root, "*")] }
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
    // Без pre-bundle npm-пакет тянет тысячи отдельных модулей Heroicons и date-fns.
    optimizeDeps: env.local
      ? {}
      : {
          include: [
            "@heroicons/vue/20/solid",
            "@heroicons/vue/24/solid",
            "@heroicons/vue/24/outline",
            "date-fns",
            "date-fns/locale",
            "lodash-es"
          ].map((name) => "fishtvue > " + name)
        },
    cacheDir: "node_modules/.vite-" + env.cacheKey,
    server: { fs: { allow: [repo] } },
    resolve: { dedupe: ["vue", "nuxt", "fishtvue"], alias: env.alias },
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
