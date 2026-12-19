import type { AccordionItemData, AccordionProps } from "fishtvue/accordion"

export type Key = keyof AccordionProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: AccordionProps
  samples: Partial<AccordionProps>[]
}

export const groups = {
  "Секции и поведение": ["items", "multiple", "animationDuration", "icon"],
  Стилизация: ["class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  animationDuration: [0, 100, 200, 300, 500, 1000],
  icon: ["Plus", "ChevronDown", "ArrowDownCircle"]
} satisfies Partial<Record<Key, readonly (string | number)[]>>

export function makeItems(count: number, open: number[] = []) {
  return Array.from({ length: Math.max(0, Math.min(20, Math.floor(count))) }, (_, index) => ({
    key: `section-${index + 1}`,
    title: ["Профиль", "Уведомления", "Приватность", "Интеграции", "Доступ"][index % 5] + ` · ${index + 1}`,
    subtitle: `Настройки раздела ${index + 1}. Здесь можно проверить раскрытие содержимого и доступность управления.`,
    detail: `Ответственный: команда ${["Web", "Design", "Platform"][index % 3]}`,
    template: index % 4 === 3 ? "details" : undefined,
    open: open.includes(index)
  })) satisfies AccordionItemData[]
}

const base: AccordionProps = {
  items: makeItems(4),
  multiple: false,
  animationDuration: 200,
  icon: "ChevronDown"
}

const samples: Partial<AccordionProps>[] = [
  { items: makeItems(3, [0]), multiple: false },
  { items: makeItems(4, [0, 2]), multiple: true },
  { items: makeItems(5), multiple: false, icon: "Plus", animationDuration: 500 }
]

function example(id: string, title: string, description: string, keys: Key[], initial: AccordionProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<AccordionProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as AccordionProps)
}

const singles: Scenario[] = [
  single(
    "items",
    "Замените набор секций и исходно раскрытые элементы. Измените заголовок или subtitle через JSON.",
    makeItems(5, [1])
  ),
  single("multiple", "Проверьте, может ли одновременно оставаться раскрыто несколько секций.", true, {
    items: makeItems(4, [0])
  }),
  single(
    "animationDuration",
    "Измените время перехода и сравните раскрытие, закрытие и задержку размонтирования пустого набора.",
    1000
  ),
  single("icon", "Сравните встроенные Plus, ChevronDown и ArrowDownCircle у закрытых и раскрытых секций.", "Plus"),
  single(
    "class",
    "Добавьте класс корневому элементу и проверьте его в DOM.",
    "rounded-xl border border-emerald-500 px-3"
  ),
  single("classes", "Проверьте классы секции, заголовка, title и панели по отдельности.", {
    item: "rounded-lg bg-slate-50 px-3",
    header: "text-emerald-700",
    panel: "text-sky-700"
  })
]

const combinations: Scenario[] = [
  example(
    "single-open",
    "Один раскрытый раздел",
    "При multiple=false открытие другой секции закрывает предыдущую. Следите за aria-expanded, событием toggle и полным набором open-флагов.",
    ["items", "multiple", "icon"],
    { ...base, items: makeItems(4, [0]), multiple: false, icon: "ChevronDown" }
  ),
  example(
    "multiple-open",
    "Несколько раскрытых разделов",
    "Откройте несколько секций подряд и затем закройте одну. Остальные должны сохранять состояние.",
    ["items", "multiple", "animationDuration"],
    { ...base, items: makeItems(5, [0, 2]), multiple: true, animationDuration: 300 }
  ),
  example(
    "custom-slots",
    "Слоты и содержимое секции",
    "Сравните кастомный title, item-subtitle и динамический template-slot. Выключите слоты переключателями, чтобы вернуться к штатной разметке.",
    ["items", "icon"],
    { ...base, items: makeItems(5), icon: "ArrowDownCircle" }
  ),
  example(
    "compound-api",
    "Compound API с AccordionItem",
    "Переключите источник на renderless AccordionItem. Сравните default-slot контент и subtitle fallback; схема items при наличии имеет приоритет.",
    ["multiple", "animationDuration", "icon"],
    { ...base, multiple: true, icon: "Plus" }
  ),
  example(
    "keyboard-a11y",
    "Клавиатура и ARIA",
    "Tab фокусирует текущий заголовок. Стрелки вверх/вниз, Home и End перемещают roving tabindex. Связи aria-controls и aria-labelledby соединяют заголовок с region.",
    ["items", "multiple"],
    { ...base, items: makeItems(4, [0]) }
  ),
  example(
    "empty",
    "Пустой набор секций",
    "Проверьте пустое состояние, когда root не отрисован и rootRef равен null. Добавьте секции через редактор items, чтобы восстановить компонент.",
    ["items", "animationDuration"],
    { ...base, items: [] }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настройте все props, источник секций, slots и состояние раскрытия. Сравнивайте aria-атрибуты, события toggle и exposed dataItems.",
  Object.values(groups).flat(),
  { ...base }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseItems(raw: string): AccordionItemData[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new TypeError("Ожидается массив секций.")
  if (parsed.some((item) => !item || typeof item !== "object" || Array.isArray(item) || typeof item.title !== "string"))
    throw new TypeError("У каждой секции должно быть строковое поле title.")
  return parsed as AccordionItemData[]
}

export function parseClasses(raw: string): NonNullable<AccordionProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<AccordionProps["classes"]>
}
