export default {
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
