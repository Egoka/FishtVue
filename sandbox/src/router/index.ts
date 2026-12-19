import { createRouter, createWebHistory } from "vue-router"
import { components } from "../catalog"

const pages = new Map<string, () => Promise<{ default: import("vue").Component }>>([
  ["input", () => import("../views/InputView.vue")],
  ["calendar", () => import("../views/CalendarView.vue")],
  ["select", () => import("../views/SelectView.vue")],
  ["switch", () => import("../views/SwitchView.vue")],
  ["textarea", () => import("../views/TextareaView.vue")],
  ["form", () => import("../views/FormView.vue")],
  ["button", () => import("../views/ButtonView.vue")],
  ["table", () => import("../views/TableView.vue")],
  ["pagination", () => import("../views/PaginationView.vue")],
  ["virtual-scroller", () => import("../views/VirtualScrollerView.vue")],
  ["accordion", () => import("../views/AccordionView.vue")],
  ["split", () => import("../views/SplitView.vue")],
  ["separator", () => import("../views/SeparatorView.vue")],
  ["dialog", () => import("../views/DialogView.vue")],
  ["fix-window", () => import("../views/FixWindowView.vue")],
  ["menu", () => import("../views/MenuView.vue")],
  ["alert", () => import("../views/AlertView.vue")],
  ["badge", () => import("../views/BadgeView.vue")],
  ["loading", () => import("../views/LoadingView.vue")],
  ["icons", () => import("../views/IconsView.vue")],
  ["layout", () => import("../views/LayoutView.vue")]
])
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
      component: pages.get(item.slug) ?? (() => import("../views/DemoView.vue")),
      props: pages.has(item.slug) ? false : { item },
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
