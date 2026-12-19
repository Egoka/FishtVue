import { defineNuxtRouteMiddleware, navigateTo } from "#app"
import { legacyRoutes } from "../utils/legacyRoutes"

export default defineNuxtRouteMiddleware((to) => {
  const target = legacyRoutes.get(to.path.replace(/\/$/, ""))
  if (!target) return
  const [path, anchor] = target.split("#")
  const hash = anchor && (!to.hash || to.hash === "#methods") ? "#" + anchor : to.hash
  return navigateTo({ path, query: to.query, hash }, { redirectCode: 301 })
})
