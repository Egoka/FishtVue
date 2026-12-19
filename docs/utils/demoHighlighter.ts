import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

function createDemoHighlighter() {
  return createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [import("shiki/themes/vitesse-light.mjs"), import("shiki/themes/vitesse-dark.mjs")],
    langs: [import("shiki/langs/vue.mjs")]
  })
}

let pending: ReturnType<typeof createDemoHighlighter> | undefined

export function getDemoHighlighter() {
  return (pending ??= createDemoHighlighter().catch((error) => {
    pending = undefined
    throw error
  }))
}
