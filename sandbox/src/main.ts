import "./assets/main.css"

import { createApp, defineAsyncComponent, h } from "vue"
import { createPinia } from "pinia"
import FishtVue from "fishtvue/config"

import router from "./router"
import SourceLink from "../../e2e/SourceLink.vue"
declare const __FISHTVUE__: { source: string; version: string; otherPort: number }
const scenario = location.pathname.match(/^\/e2e\/([\w-]+)$/)?.[1]
const App = scenario
  ? defineAsyncComponent(() => import("../../e2e/ComponentCase.vue"))
  : defineAsyncComponent(() => import("./App.vue"))
const app = createApp({
  render: () => [
    h(SourceLink, { info: __FISHTVUE__, key: router.currentRoute.value.fullPath }),
    h(App, scenario ? { name: scenario } : {})
  ]
})

app.use(createPinia())
if (!scenario) app.use(router)
app.use(FishtVue, {
  optionsTheme: scenario ? {} : { darkModeSelector: "html.dark" }
})

app.mount("#app")
