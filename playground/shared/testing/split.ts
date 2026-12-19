import type { Panel, SplitProps } from "fishtvue/split"

export type Key = keyof SplitProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: SplitProps
  samples: Partial<SplitProps>[]
}

export const groups = {
  "Панели и размеры": ["panels", "orientation", "units", "autoSaveName"],
  "Разделитель и стили": ["separatorType", "separatorFade", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  orientation: ["horizontal", "vertical"],
  units: ["percentages", "pixels"],
  separatorType: ["strip", "hexagon", "ArrowLeftRight", "ArrowsUpDown"],
  sizes: ["equal", "sidebar", "three", "limited", "disabled", "hidden"]
} as const

export const makePanels = (preset: string): Panel[] => {
  switch (preset) {
    case "sidebar":
      return [
        { name: "sidebar", size: 28, minSize: 18, maxSize: 42, label: "Навигация" },
        { name: "content", size: 72, minSize: 35, label: "Рабочая область" }
      ]
    case "three":
      return [
        { name: "left", size: 24, minSize: 12, maxSize: 40, label: "Список" },
        { name: "center", size: 48, minSize: 25, label: "Редактор" },
        { name: "right", size: 28, minSize: 15, maxSize: 45, label: "Свойства" }
      ]
    case "limited":
      return [
        { name: "left", size: 30, minSize: 25, maxSize: 35, label: "25–35%" },
        { name: "right", size: 70, minSize: 45, maxSize: 75, label: "45–75%" }
      ]
    case "disabled":
      return [
        { name: "fixed", size: 25, disabled: true, label: "Зафиксирована" },
        { name: "main", size: 75, label: "Изменяемая" }
      ]
    case "hidden":
      return [
        { name: "sidebar", size: 25, hidden: true, label: "Скрытая навигация" },
        { name: "main", size: 100, label: "Основной контент" }
      ]
    default:
      return [
        { name: "left", size: 50, label: "Панель A" },
        { name: "right", size: 50, label: "Панель B" }
      ]
  }
}

const base: SplitProps = {
  panels: makePanels("equal"),
  orientation: "horizontal",
  units: "percentages",
  separatorType: "strip",
  separatorFade: true
}

const samples: Partial<SplitProps>[] = [
  { panels: makePanels("sidebar"), orientation: "horizontal", units: "percentages" },
  { panels: makePanels("three"), orientation: "horizontal", units: "percentages", separatorType: "hexagon" },
  {
    panels: [
      { name: "top", size: 120, minSize: 80, label: "Верхняя панель" },
      { name: "bottom", size: 320, label: "Нижняя панель" }
    ],
    orientation: "vertical",
    units: "pixels",
    separatorType: "ArrowsUpDown"
  }
]

function example(id: string, title: string, description: string, keys: Key[], initial: SplitProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<SplitProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as SplitProps)
}

const singles: Scenario[] = [
  single(
    "panels",
    "Редактируйте JSON-панели. Проверьте size, minSize, maxSize, disabled, hidden и пользовательские поля, доступные в slot.",
    makePanels("three")
  ),
  single(
    "orientation",
    "Сравните horizontal и vertical. Для вертикального режима доступны разделители с соответствующей ориентацией и стрелки вверх/вниз.",
    "vertical",
    {
      panels: [
        { name: "top", size: 40, label: "Верх" },
        { name: "bottom", size: 60, label: "Низ" }
      ]
    }
  ),
  single(
    "units",
    "В percentages значения задаются как доли 100. В pixels размер отсчитывается по ширине или высоте контейнера, в зависимости от orientation.",
    "pixels",
    {
      orientation: "vertical",
      panels: [
        { name: "top", size: 110, label: "110 px" },
        { name: "bottom", size: 260, label: "Остаток" }
      ]
    }
  ),
  single(
    "autoSaveName",
    "Измените размер, затем перезагрузите страницу: значение сохраняется в localStorage под ключом fv-split-{имя}. Ключ изолирован для каждого имени.",
    "split-sandbox-layout",
    { panels: makePanels("sidebar") }
  ),
  single(
    "separatorType",
    "Сравните стандартную полосу, hexagon и иконки. Доступные варианты зависят от экспорта Icons.",
    "hexagon"
  ),
  single("separatorFade", "Включите или выключите приглушение грип-разделителя до наведения указателя.", false),
  single(
    "class",
    "Добавьте классы корневому контейнеру, например rounded-xl border-2 border-emerald-500.",
    "rounded-xl border-2 border-emerald-500"
  ),
  single(
    "classes",
    "Проверьте panel, separator, separatorIcon и overlay отдельно. Overlay появляется во время перетаскивания.",
    {
      panel: "bg-sky-50 dark:bg-sky-950",
      separator: "bg-emerald-500",
      separatorIcon: "opacity-100",
      overlay: "cursor-col-resize"
    }
  )
]

const combinations: Scenario[] = [
  example(
    "bounded-sidebar",
    "Ограниченная боковая панель",
    "Перетаскивайте границу и используйте стрелки. size, minSize и maxSize должны удерживать панель в допустимом диапазоне.",
    ["panels", "orientation", "units"],
    { ...base, panels: makePanels("sidebar") }
  ),
  example(
    "vertical-pixels",
    "Вертикальное разделение в пикселях",
    "Попробуйте ArrowDown/ArrowUp и Home/End. aria-orientation и размеры должны отражать вертикальную геометрию.",
    ["panels", "orientation", "units", "separatorType"],
    {
      ...base,
      panels: [
        { name: "preview", size: 130, minSize: 90, maxSize: 220, label: "Предпросмотр" },
        { name: "details", size: 260, minSize: 120, label: "Детали" }
      ],
      orientation: "vertical",
      units: "pixels",
      separatorType: "ArrowsUpDown"
    }
  ),
  example(
    "three-panels",
    "Три панели и перенос изменения размера",
    "Изменяйте центральную панель. Соседние панели перераспределяют размер, пока их лимиты это позволяют.",
    ["panels", "separatorType", "separatorFade"],
    { ...base, panels: makePanels("three"), separatorType: "hexagon", separatorFade: false }
  ),
  example(
    "hidden-panel",
    "Скрываемая боковая панель",
    "Поменяйте hidden у первой панели в JSON. Сравните число панелей, separator и итоговые размеры.",
    ["panels", "orientation"],
    { ...base, panels: makePanels("hidden") }
  ),
  example(
    "disabled-panel",
    "Фиксированная панель",
    "Разделитель между disabled-панелью и соседней становится недоступным для изменения. Сравните его aria-disabled и управление с клавиатуры.",
    ["panels", "units"],
    { ...base, panels: makePanels("disabled") }
  ),
  example(
    "keyboard",
    "Клавиатура и ARIA separator",
    "Нажмите «Фокусировать разделитель», затем используйте стрелки. Shift увеличивает шаг, Home и End упираются в minSize и maxSize. Проверьте aria-valuenow и aria-controls.",
    ["panels", "orientation", "units"],
    { ...base, panels: makePanels("limited") }
  ),
  example(
    "persistence",
    "Сохранение размера между перезагрузками",
    "Измените размер мышью или клавиатурой, затем перезагрузите страницу. Имя autoSaveName сохраняет собственную раскладку в localStorage.",
    ["panels", "autoSaveName", "units"],
    { ...base, panels: makePanels("sidebar"), autoSaveName: "split-sandbox-persistence" }
  ),
  example(
    "scoped-slots",
    "Scoped slots панелей",
    "Для каждой панели slot получает текущий size и исходный объект panel с пользовательскими полями. Меняйте label в JSON.",
    ["panels", "orientation"],
    { ...base, panels: makePanels("three"), orientation: "horizontal" }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настраивайте все props и массив панелей. Используйте JSON для комбинаций ограничений, hidden и disabled, а затем проверяйте события, размеры, ARIA и работу слотов.",
  Object.values(groups).flat(),
  { ...base }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parsePanels(raw: string): Panel[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new TypeError("Ожидается массив панелей.")
  if (
    parsed.some(
      (panel) =>
        !panel ||
        typeof panel !== "object" ||
        Array.isArray(panel) ||
        typeof panel.name !== "string" ||
        !panel.name.trim()
    )
  )
    throw new TypeError("У каждой панели должно быть непустое строковое поле name.")
  if (new Set(parsed.map((panel) => panel.name)).size !== parsed.length)
    throw new TypeError("Имена панелей должны быть уникальными.")
  for (const panel of parsed) {
    for (const key of ["size", "minSize", "maxSize"] as const)
      if (
        panel[key] !== undefined &&
        (typeof panel[key] !== "number" || !Number.isFinite(panel[key]) || panel[key] < 0)
      )
        throw new TypeError(`${key} должен быть неотрицательным числом.`)
    if (typeof panel.minSize === "number" && typeof panel.maxSize === "number" && panel.minSize > panel.maxSize)
      throw new TypeError("minSize не может быть больше maxSize.")
    if (panel.disabled !== undefined && typeof panel.disabled !== "boolean")
      throw new TypeError("disabled должен быть boolean.")
    if (panel.hidden !== undefined && typeof panel.hidden !== "boolean")
      throw new TypeError("hidden должен быть boolean.")
  }
  return parsed as Panel[]
}

export function parseClasses(raw: string): NonNullable<SplitProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<SplitProps["classes"]>
}
