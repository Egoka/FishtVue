import { createRequire } from "node:module"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import type { Nuxt } from "@nuxt/schema"

export async function loadNuxtKit(nuxt?: Nuxt): Promise<typeof import("@nuxt/kit")> {
  const { rootDir = process.cwd(), modulesDir = [] } = nuxt?.options ?? {}
  const requireFromApp = createRequire(resolve(rootDir, "package.json"))
  let kitEntry: string
  try {
    // У Nuxt есть собственный Kit. Резолв от его манифеста работает и при изоляции pnpm.
    const nuxtManifest = requireFromApp.resolve("nuxt/package.json", { paths: [rootDir, ...modulesDir] })
    kitEntry = createRequire(nuxtManifest).resolve("@nuxt/kit")
  } catch (cause) {
    throw new Error("Cannot resolve Nuxt Kit. Install Nuxt in the application using fishtvue/module.", { cause })
  }
  return import(pathToFileURL(kitEntry).href)
}
