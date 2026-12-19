import type { FixWindowClassKey, FixWindowProps } from "fishtvue/fixwindow"

export type Key = keyof FixWindowProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: FixWindowProps
  samples: Partial<FixWindowProps>[]
}

export const groups = {
  "Модель и триггер": ["modelValue", "el", "eventOpen", "eventClose", "openDelay", "stopOpenPropagation"],
  Позиционирование: ["strategy", "position", "scrollableEl", "marginPx", "translatePx", "paddingWindow", "byCursor"],
  "Содержимое и доступность": [
    "closeButton",
    "focusTrap",
    "role",
    "ariaLabel",
    "ariaLabelledby",
    "ariaDescribedby",
    "initialFocus",
    "returnFocus"
  ],
  "Рендер и стили": ["teleport", "mode", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  el: ["#fixwindow-target-center", "#fixwindow-target-bottom", "#fixwindow-target-edge"],
  scrollableEl: ["#fixwindow-scroll-area", "#fixwindow-scroll-content"],
  strategy: ["fixed", "absolute"],
  position: [
    "top",
    "bottom",
    "left",
    "right",
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "center-top",
    "center-bottom",
    "center-left",
    "center-right",
    "left-top",
    "left-bottom",
    "right-top",
    "right-bottom",
    "center"
  ],
  mode: ["filled", "outlined", "underlined"],
  eventOpen: ["hover", "click", "mousedown", "mouseup", "dblclick", "contextmenu", "none"],
  eventClose: ["hover", "click", "mousedown", "mouseup", "dblclick", "contextmenu", "none"],
  role: ["tooltip", "dialog", "menu"],
  teleport: ["inline", "body", "#fixwindow-teleport-target"]
} satisfies Partial<Record<Key, string[]>>

const base: FixWindowProps = {
  modelValue: false,
  el: "#fixwindow-target-center",
  eventOpen: "click",
  eventClose: "click",
  strategy: "fixed",
  position: "bottom",
  marginPx: 8,
  translatePx: 0,
  paddingWindow: 8,
  closeButton: true,
  teleport: false,
  role: "dialog",
  ariaLabel: "Демонстрационное плавающее окно"
}
const allSamples: Partial<FixWindowProps>[] = [
  { eventOpen: "hover", eventClose: "hover", openDelay: 250, role: "tooltip", closeButton: false },
  { eventOpen: "click", eventClose: "click", position: "right", strategy: "fixed", paddingWindow: 12 },
  { byCursor: true, position: "center-bottom", eventOpen: "click", eventClose: "click", teleport: "body" }
]
function scenario(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: Partial<FixWindowProps>,
  samples = allSamples
): Scenario {
  return { id, title, description, keys, initial: { ...base, ...initial }, samples }
}

const propDescriptions: Record<Key, string> = {
  modelValue: "Управляйте видимостью снаружи и следите за update:modelValue.",
  el: "Выберите элемент, относительно которого рассчитывается положение окна.",
  scrollableEl: "Укажите прокручиваемую область и проверьте пересчёт позиции при её прокрутке.",
  strategy: "Сравните fixed и absolute CSS-стратегии позиционирования.",
  position: "Проверьте вертикальные, горизонтальные, угловые и центрированные placements.",
  class: "Передайте классы корневому элементу data-fix-window.",
  classes: "Настройте классы root, content и close через карту classes.",
  mode: "Сравните встроенные стили filled, outlined и underlined.",
  eventOpen: "Выберите событие на trigger. Значение none оставляет программное открытие.",
  eventClose: "Выберите событие закрытия. Для проверки click outside откройте окно и нажмите вне него.",
  openDelay: "Задайте задержку открытия в миллисекундах и быстро повторите trigger.",
  marginPx: "Настройте прозрачную hover-границу вокруг окна, помогающую пройти от trigger к содержимому.",
  translatePx: "Сдвиньте рассчитанное положение на заданное число пикселей.",
  paddingWindow: "Увеличьте безопасный отступ от окна браузера для flip и shift.",
  byCursor: "Привяжите окно к координатам последнего события мыши на trigger.",
  closeButton: "Покажите или скройте встроенную кнопку закрытия.",
  stopOpenPropagation: "При программном open(event) остановите распространение исходного события.",
  teleport: "Сравните inline-рендер, body и выделенную DOM-цель.",
  focusTrap: "Включите циклическую навигацию Tab по полям внутри popover.",
  role: "Задайте семантическую роль вручную. Без неё hover открывает tooltip, другие события — dialog.",
  ariaLabel: "Задайте accessible name через aria-label.",
  ariaLabelledby: "Свяжите окно с заголовком внутри его default slot.",
  ariaDescribedby: "Свяжите окно с поясняющим текстом внутри его default slot.",
  initialFocus: "Укажите CSS-селектор элемента, который получит фокус при открытии с focusTrap.",
  returnFocus: "Выберите, должен ли фокус вернуться к trigger после закрытия."
}

const singles: Scenario[] = (Object.keys(propDescriptions) as Key[]).map((key) => {
  const initial: Partial<FixWindowProps> = {}
  if (key === "eventOpen")
    Object.assign(initial, { eventOpen: "hover", eventClose: "hover", role: undefined, closeButton: false })
  if (key === "eventClose") Object.assign(initial, { eventOpen: "click", eventClose: "none" })
  if (key === "el") initial.el = "#fixwindow-target-edge"
  if (key === "scrollableEl") Object.assign(initial, { scrollableEl: "#fixwindow-scroll-area", position: "bottom" })
  if (key === "byCursor") Object.assign(initial, { byCursor: true, position: "center-bottom" })
  if (key === "focusTrap" || key === "initialFocus")
    Object.assign(initial, { focusTrap: true, initialFocus: "[data-fixwindow-focus]" })
  if (key === "ariaLabelledby") Object.assign(initial, { ariaLabel: undefined, ariaLabelledby: "fixwindow-slot-title" })
  if (key === "ariaDescribedby") initial.ariaDescribedby = "fixwindow-slot-description"
  if (key === "teleport") initial.teleport = "#fixwindow-teleport-target"
  if (key === "classes")
    initial.classes = { root: "ring-2 ring-violet-500", content: "rounded-xl", close: "text-rose-600" }
  if (key === "class") initial.class = "ring-2 ring-emerald-500"
  const samples: Record<Key, unknown> = {
    modelValue: false,
    el: "#fixwindow-target-edge",
    scrollableEl: "#fixwindow-scroll-area",
    strategy: "absolute",
    position: "top-right",
    class: "ring-2 ring-emerald-500",
    classes: { root: "ring-2 ring-violet-500", content: "rounded-xl", close: "text-rose-600" },
    mode: "outlined",
    eventOpen: "hover",
    eventClose: "none",
    openDelay: 400,
    marginPx: 12,
    translatePx: 12,
    paddingWindow: 12,
    byCursor: true,
    closeButton: true,
    stopOpenPropagation: true,
    teleport: "body",
    focusTrap: true,
    role: "menu",
    ariaLabel: "Пример FixWindow",
    ariaLabelledby: "fixwindow-slot-title",
    ariaDescribedby: "fixwindow-slot-description",
    initialFocus: "[data-fixwindow-focus]",
    returnFocus: true
  }
  return scenario(key, key, propDescriptions[key], [key], {
    ...initial,
    [key]: samples[key]
  } as Partial<FixWindowProps>)
})

const combinations: Scenario[] = [
  scenario(
    "hover-tooltip",
    "Подсказка при наведении",
    "Комбинация eventOpen/eventClose, задержки, безопасной роли tooltip и отключённой кнопки закрытия. Переместите курсор с trigger в popover, затем наружу.",
    ["eventOpen", "eventClose", "openDelay", "role", "marginPx", "closeButton"],
    { eventOpen: "hover", eventClose: "hover", openDelay: 150, role: "tooltip", marginPx: 10, closeButton: false }
  ),
  scenario(
    "edge-flip",
    "Flip и shift у края окна",
    "Откройте popover у правого нижнего края. Сравните placement до и после автоматического flip/shift, меняя paddingWindow и position.",
    ["el", "position", "strategy", "paddingWindow", "translatePx"],
    { el: "#fixwindow-target-edge", position: "bottom-right", strategy: "fixed", paddingWindow: 16, translatePx: 2 }
  ),
  scenario(
    "cursor-menu",
    "Контекстное меню у курсора",
    "Правый клик на trigger отменяет browser menu и сохраняет координаты события. Проверяйте роль menu, click outside и close button.",
    ["byCursor", "eventOpen", "eventClose", "position", "role", "closeButton"],
    {
      byCursor: true,
      eventOpen: "contextmenu",
      eventClose: "click",
      position: "center-bottom",
      role: "menu",
      closeButton: true
    }
  ),
  scenario(
    "focus-popover",
    "Popover с циклическим фокусом",
    "Проверьте initialFocus, Tab/Shift+Tab, Escape и возврат фокуса к trigger.",
    ["focusTrap", "initialFocus", "returnFocus", "eventOpen", "eventClose", "ariaLabelledby", "ariaDescribedby"],
    {
      focusTrap: true,
      initialFocus: "[data-fixwindow-focus]",
      returnFocus: true,
      eventOpen: "click",
      eventClose: "click",
      ariaLabelledby: "fixwindow-slot-title",
      ariaDescribedby: "fixwindow-slot-description",
      ariaLabel: undefined
    }
  ),
  scenario(
    "scroll-teleport",
    "Прокручиваемая область и Teleport",
    "Сравните fixed/absolute, прокрутите область, измените target и переключите рендер в отдельную DOM-цель.",
    ["scrollableEl", "strategy", "el", "position", "teleport", "paddingWindow"],
    {
      scrollableEl: "#fixwindow-scroll-area",
      strategy: "absolute",
      position: "right",
      teleport: "#fixwindow-teleport-target",
      paddingWindow: 8
    }
  ),
  scenario(
    "controlled",
    "Управляемое состояние и программные методы",
    "Кнопки вызывают open(event), close(event) и updatePosition(). События модели и переходов отображаются в журнале.",
    ["modelValue", "eventOpen", "eventClose", "stopOpenPropagation", "closeButton", "role"],
    {
      modelValue: false,
      eventOpen: "none",
      eventClose: "none",
      stopOpenPropagation: true,
      closeButton: true,
      role: "dialog"
    }
  )
]

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Позиционирование и сочетания", items: combinations },
  {
    title: "Свободная проверка",
    items: [
      scenario(
        "custom",
        "Своя комбинация",
        "Настройте каждый prop, выберите target и проверяйте живые координаты, DOM-атрибуты, слоты, фокус и журнал событий.",
        Object.values(groups).flat(),
        { closeButton: true }
      )
    ]
  }
]

export function parseClasses(raw: string): Partial<Record<FixWindowClassKey | "root", string | string[]>> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  for (const [key, value] of Object.entries(parsed)) {
    if (!["root", "content", "close"].includes(key)) throw new TypeError(`Неизвестный ключ classes: ${key}.`)
    if (typeof value !== "string" && (!Array.isArray(value) || !value.every((item) => typeof item === "string")))
      throw new TypeError(`Класс ${key} должен быть строкой или массивом строк.`)
  }
  return parsed as Partial<Record<FixWindowClassKey | "root", string | string[]>>
}
