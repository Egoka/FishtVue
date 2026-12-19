import { fileURLToPath, URL } from "node:url"

import { defineConfig } from "vite"
import tailwindcss from "@tailwindcss/vite"
import vue from "@vitejs/plugin-vue"
import vueDevTools from "vite-plugin-vue-devtools"

import { playground } from "../scripts/playgrounds.mjs"
const env = playground("vue")
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), env.guard],
  cacheDir: "node_modules/.vite-" + env.cacheKey,
  build: {
    outDir: "dist/" + env.source,
    rollupOptions: {
      output: {
        // Отделяем функции дат и локали от общего кода демо и E2E.
        manualChunks(id) {
          if (/[\\/]date-fns[\\/]/.test(id)) return "dates"
        }
      }
    }
  },
  define: { __FISHTVUE__: JSON.stringify(env.info) },
  resolve: {
    dedupe: ["vue", "fishtvue"],
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
      { find: "@playground", replacement: fileURLToPath(new URL("../playground/shared", import.meta.url)) },
      {
        find: "@vueuse/core",
        replacement: fileURLToPath(new URL("./node_modules/@vueuse/core", import.meta.url))
      },
      {
        find: "vue-router",
        replacement: fileURLToPath(new URL("./node_modules/vue-router", import.meta.url))
      },
      ...env.alias
    ]
  },
  preview: { port: Number(process.env.PORT) || env.port, strictPort: true },
  server: { port: Number(process.env.PORT) || env.port, strictPort: true, fs: { allow: [".."] } }
})
