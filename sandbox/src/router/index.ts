import { createRouter, createWebHistory } from "vue-router"
import { components } from "@playground/catalog"
import ComponentRoute from "@playground/components/ComponentRoute.vue"
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, saved) {
    const target = to.hash && document.getElementById(to.hash.slice(1))
    if (target) return { el: target, top: window.innerWidth < 768 ? 150 : 90, behavior: "instant" }
    if (saved) return { ...saved, behavior: "instant" }
    return { top: 0, behavior: "instant" }
  },
  routes: [
    ...components.map((item) => ({
      path: "/components/" + item.slug,
      name: item.slug,
      component: ComponentRoute,
      props: { slug: item.slug },
      meta: { title: item.name }
    })),
    {
      path: "/",
      name: "home",
      component: () => import("../views/HomeView.vue")
    },
    {
      path: "/about",
      name: "about",
      component: () => import("../views/AboutView.vue")
    },
    { path: "/:pathMatch(.*)*", redirect: "/" }
  ]
})

router.afterEach((to) => {
  document.title = (to.meta.title ? to.meta.title + " · " : "") + "FishtVue Sandbox"
})

export default router
