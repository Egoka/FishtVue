import type { Component } from "vue"
import { defineAsyncComponent } from "vue"

export const componentPages: Record<string, Component> = {
  input: defineAsyncComponent(() => import("./views/InputView.vue")),
  select: defineAsyncComponent(() => import("./views/SelectView.vue")),
  calendar: defineAsyncComponent(() => import("./views/CalendarView.vue")),
  switch: defineAsyncComponent(() => import("./views/SwitchView.vue")),
  textarea: defineAsyncComponent(() => import("./views/TextareaView.vue")),
  form: defineAsyncComponent(() => import("./views/FormView.vue")),
  button: defineAsyncComponent(() => import("./views/ButtonView.vue")),
  table: defineAsyncComponent(() => import("./views/TableView.vue")),
  pagination: defineAsyncComponent(() => import("./views/PaginationView.vue")),
  "virtual-scroller": defineAsyncComponent(() => import("./views/VirtualScrollerView.vue")),
  accordion: defineAsyncComponent(() => import("./views/AccordionView.vue")),
  split: defineAsyncComponent(() => import("./views/SplitView.vue")),
  separator: defineAsyncComponent(() => import("./views/SeparatorView.vue")),
  dialog: defineAsyncComponent(() => import("./views/DialogView.vue")),
  "fix-window": defineAsyncComponent(() => import("./views/FixWindowView.vue")),
  menu: defineAsyncComponent(() => import("./views/MenuView.vue")),
  alert: defineAsyncComponent(() => import("./views/AlertView.vue")),
  badge: defineAsyncComponent(() => import("./views/BadgeView.vue")),
  loading: defineAsyncComponent(() => import("./views/LoadingView.vue")),
  icons: defineAsyncComponent(() => import("./views/IconsView.vue")),
  layout: defineAsyncComponent(() => import("./views/LayoutView.vue"))
}
