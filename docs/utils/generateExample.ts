// Строка для буфера обмена. Только Shiki формирует HTML для отображения.
export function generateExample(name: string, values: Record<string, unknown>) {
  const declarations: string[] = []
  const attrs: string[] = []
  for (const [key, value] of Object.entries(values)) {
    if (value == null) continue
    if (typeof value === "string") {
      const escaped = value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
      attrs.push(`${key}="${escaped}"`)
    } else if (typeof value === "object") {
      const variable = "example" + key[0].toUpperCase() + key.slice(1)
      // Не даём значению завершить блок script внутри SFC.
      const json = JSON.stringify(value, null, 2).replaceAll("<", "\\u003c")
      declarations.push(`const ${variable} = ${json}`)
      attrs.push(`:${key}="${variable}"`)
    } else {
      attrs.push(`:${key}="${value}"`)
    }
  }
  const content = name === "Button" || name === "Badge" ? name : ""
  const tag = `<${name}${attrs.length ? "\n  " + attrs.join("\n  ") + "\n" : ""}>${content}</${name}>`
  return declarations.length
    ? `<script setup>\n${declarations.join("\n")}\n</script>\n\n<template>\n  ${tag.replaceAll("\n", "\n  ")}\n</template>`
    : tag
}
