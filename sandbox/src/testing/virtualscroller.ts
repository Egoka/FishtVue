import type { VirtualScrollerProps } from "fishtvue/virtualscroller"

export type Key = keyof VirtualScrollerProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: VirtualScrollerProps
  samples: Partial<VirtualScrollerProps>[]
}

export const groups = {
  "Данные и размер окна": ["items", "itemSize", "estimatedItemSize", "orientation", "scrollHeight", "scrollWidth"],
  Виртуализация: ["overscan", "threshold", "throttle"],
  "Загрузка и полоса прокрутки": ["lazy", "appendOnly", "loading", "loader", "scrollbar"],
  Стилизация: ["class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  itemSize: ["auto", "32", "48", "variable"],
  orientation: ["vertical", "horizontal", "both"],
  scrollbar: ["macos", "thin", "native", "hidden"]
} satisfies Partial<Record<Key, string[]>>

export function makeItems(count: number) {
  return Array.from({ length: Math.max(0, Math.min(10000, Math.floor(count))) }, (_, index) => ({
    id: index + 1,
    name: `Элемент ${String(index + 1).padStart(4, "0")}`,
    group: ["Компоненты", "Документация", "Тесты", "Примеры"][index % 4],
    detail: `Позиция ${index + 1} · ${index % 4 === 0 ? "длинная запись для проверки переменной высоты" : "короткая запись"}`
  }))
}

const base: VirtualScrollerProps = {
  items: makeItems(240),
  itemSize: 40,
  estimatedItemSize: 44,
  orientation: "vertical",
  scrollHeight: 240,
  scrollWidth: 560,
  overscan: 3,
  threshold: 40,
  throttle: 0,
  scrollbar: "thin",
  loader: true
}

const samples: Partial<VirtualScrollerProps>[] = [
  { items: makeItems(16), threshold: 40, orientation: "vertical" },
  { items: makeItems(1000), itemSize: 32, orientation: "vertical", overscan: 2 },
  { items: makeItems(180), itemSize: 64, orientation: "horizontal", scrollHeight: 160, scrollWidth: 620 },
  { items: makeItems(180), itemSize: 96, orientation: "both", scrollHeight: 360, scrollWidth: 620 }
]

function example(id: string, title: string, description: string, keys: Key[], initial: VirtualScrollerProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<VirtualScrollerProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as VirtualScrollerProps)
}

const singles: Scenario[] = [
  single("items", "Меняйте длину набора и наблюдайте число DOM-элементов и режим виртуализации.", makeItems(500)),
  single(
    "itemSize",
    "Сравните фиксированную высоту, auto-измерение и функцию размера с чередующейся высотой.",
    (index: number) => (index % 4 === 0 ? 64 : 40)
  ),
  single("estimatedItemSize", "Оценка влияет на общий spacer и scrollbar, пока размеры элементов измеряются.", 64, {
    itemSize: "auto"
  }),
  single("orientation", "Переключите ось списка и двухмерную grid-раскладку.", "horizontal", { scrollWidth: 620 }),
  single("scrollHeight", "Меняйте высоту viewport и сравнивайте число видимых строк.", 180),
  single("scrollWidth", "Задайте ширину области для горизонтального списка или сетки.", 420, {
    orientation: "horizontal"
  }),
  single("overscan", "Сравните видимый диапазон и число заранее отрисованных элементов за краями viewport.", 10),
  single("threshold", "Ниже порога компонент выводит все элементы. Выше него включается windowing.", 12),
  single("throttle", "Ограничьте частоту scroll-событий в миллисекундах, не меняя визуальный диапазон.", 120),
  single("lazy", "Дойдите до конца списка, чтобы проверить событие lazy-load и локальную догрузку.", true),
  single("appendOnly", "При lazy-режиме сохраняйте уже показанный хвост списка при прокрутке назад.", true, {
    lazy: true
  }),
  single("loading", "Активное состояние загрузки блокирует повторную lazy-load догрузку.", true, {
    lazy: true,
    loader: true
  }),
  single("loader", "Показывайте loader-slot во время внешнего loading-состояния.", true, { loading: true }),
  single("scrollbar", "Сравните macOS overlay, thin, native и скрытую полосу прокрутки.", "hidden"),
  single(
    "class",
    "Добавьте класс корневому элементу и проверьте его на preview-компоненте.",
    "rounded-xl border-2 border-emerald-500 p-2"
  ),
  single("classes", "Проверьте классы внутренней области viewport и content через JSON.", {
    viewport: "rounded-xl ring-2 ring-sky-500",
    content: "gap-1"
  })
]

const combinations: Scenario[] = [
  example(
    "below-threshold",
    "Короткий список ниже threshold",
    "Короткий набор полностью отрисован. Уменьшите threshold, чтобы включить виртуализацию на тех же данных.",
    ["items", "threshold", "overscan"],
    { ...base, items: makeItems(16), threshold: 40, overscan: 3 }
  ),
  example(
    "long-fixed",
    "Длинный список с фиксированным размером",
    "Прокрутите большой набор, сравните элементы в DOM и абсолютные индексы. overscan расширяет окно вокруг видимой части.",
    ["items", "itemSize", "overscan", "scrollHeight", "scrollbar"],
    { ...base, items: makeItems(2000), itemSize: 36, overscan: 5, scrollHeight: 240 }
  ),
  example(
    "variable-auto",
    "Переменная высота и измерение auto",
    "Элементы имеют разную фактическую высоту. Сравните оценку, замеры, spacer и устойчивость диапазона при прокрутке.",
    ["items", "itemSize", "estimatedItemSize", "overscan"],
    { ...base, items: makeItems(600), itemSize: "auto", estimatedItemSize: 52, overscan: 4 }
  ),
  example(
    "horizontal",
    "Горизонтальная лента",
    "Прокрутите карточки по горизонтали. scrollWidth задаёт ширину окна, itemSize интерпретируется как ширина элемента.",
    ["orientation", "items", "itemSize", "scrollWidth", "scrollbar"],
    {
      ...base,
      items: makeItems(200),
      orientation: "horizontal",
      itemSize: 180,
      scrollHeight: 180,
      scrollWidth: 620,
      scrollbar: "macos"
    }
  ),
  example(
    "grid",
    "Grid по двум осям",
    "В режиме both размер элемента задаёт ячейку, число колонок зависит от viewport. Проверьте диапазон строк и абсолютные индексы ячеек.",
    ["orientation", "items", "itemSize", "scrollHeight", "scrollWidth", "overscan"],
    {
      ...base,
      items: makeItems(600),
      orientation: "both",
      itemSize: 120,
      scrollHeight: 360,
      scrollWidth: 620,
      overscan: 2
    }
  ),
  example(
    "lazy-append",
    "Infinite scroll с loader",
    "Включите appendOnly и дойдите до хвоста. Песочница имитирует догрузку локально, показывает payload события и блокирует повторный запрос во время loading.",
    ["items", "lazy", "appendOnly", "loading", "loader", "overscan"],
    { ...base, items: makeItems(180), lazy: true, appendOnly: true, loading: false, loader: true, overscan: 3 }
  ),
  example(
    "throttled-scroll",
    "Частые события при прокрутке",
    "Сопоставьте направление и позицию из scroll с изменениями scroll-index-change. Throttle сглаживает только scroll-события.",
    ["throttle", "overscan", "scrollHeight", "orientation"],
    { ...base, throttle: 150, overscan: 1 }
  ),
  example(
    "slots-methods",
    "Slots и программная прокрутка",
    "Header/footer располагаются за пределами viewport. item получает индекс и active. Используйте scrollToIndex, scrollInView, refresh и getRenderedRange.",
    ["items", "itemSize", "scrollHeight", "scrollWidth", "orientation"],
    { ...base, items: makeItems(800), itemSize: 40, orientation: "vertical" }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Изменяйте все props, настройки слотов и набор данных. Проверяйте фактический диапазон, события и exposed API на одном preview.",
  Object.values(groups).flat(),
  { ...base }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseClasses(raw: string): NonNullable<VirtualScrollerProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<VirtualScrollerProps["classes"]>
}
