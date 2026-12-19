import type { BadgeProps } from "fishtvue/badge"

export type Key = keyof BadgeProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: BadgeProps
  samples: Partial<BadgeProps>[]
}

export const groups = {
  "Внешний вид": ["variant", "point"],
  "Действия и стили": ["closeButton", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  variant: ["primary", "secondary", "outline", "neutral"]
} satisfies Partial<Record<Key, readonly string[]>>

const base: BadgeProps = { variant: "primary", point: false, closeButton: false }
const samples: Partial<BadgeProps>[] = [
  { variant: "primary", point: false, closeButton: false },
  { variant: "secondary", point: true, closeButton: false },
  { variant: "outline", point: false, closeButton: true },
  { variant: "neutral", point: true, closeButton: true }
]

function example(id: string, title: string, description: string, keys: Key[], initial: BadgeProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<BadgeProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as BadgeProps)
}

const singles: Scenario[] = [
  single(
    "variant",
    "Сравните primary, secondary, outline и neutral. Вариант влияет на фон, текст и point-индикатор.",
    "secondary"
  ),
  single("point", "Включите декоративную точку-индикатор. Сравните её заливку на всех variants.", true, {
    variant: "outline"
  }),
  single(
    "closeButton",
    "Покажите встроенную кнопку закрытия. Клик эмитит close, а удаление самой метки решает родитель.",
    true,
    { variant: "neutral" }
  ),
  single("class", "Добавьте классы корневому элементу data-badge.", "ring-2 ring-emerald-500"),
  single("classes", "Переопределите содержимое, точку и корень close-кнопки независимо.", {
    content: "font-bold",
    point: "bg-rose-500",
    close: "rounded-full bg-rose-100"
  })
]

const combinations: Scenario[] = [
  example(
    "variants",
    "Четыре визуальных варианта",
    "Используйте кнопки-примеры, чтобы быстро сопоставить цвета и контраст primary, secondary, outline и neutral.",
    ["variant"],
    { ...base }
  ),
  example(
    "point-label",
    "Точка статуса и подпись",
    "Сравните онлайн-статус и категорию с точкой или без неё. Point — декоративная SVG-точка с aria-hidden.",
    ["variant", "point"],
    { ...base, variant: "secondary", point: true }
  ),
  example(
    "removable",
    "Удаляемый тег",
    "Крестик эмитит close, но Badge сам себя не удаляет. Переключите удаление родителем, снова покажите метку и вызовите exposed deleteBadge().",
    ["variant", "closeButton", "class"],
    { ...base, variant: "neutral", closeButton: true }
  ),
  example(
    "rich-slot",
    "Содержимое default slot",
    "Включите составной slot с выделенным текстом и статусной подписью. Компонент сохраняет семантику контента без собственного значения или модели.",
    ["variant", "point", "classes"],
    { ...base, variant: "outline", point: true, classes: { content: "flex items-center gap-1" } }
  ),
  example(
    "point-and-close",
    "Point вместе с close-кнопкой",
    "Проверьте логические отступы, когда индикатор и крестик присутствуют одновременно. Клик по крестику должен сообщить родителю о действии.",
    ["variant", "point", "closeButton", "classes"],
    { ...base, variant: "primary", point: true, closeButton: true }
  ),
  example(
    "rtl",
    "Логические отступы в RTL",
    "Переключите dir и сравните направление отступов у точки и close-кнопки. Классы ps/pe отражают inline-start/end.",
    ["variant", "point", "closeButton"],
    { ...base, variant: "secondary", point: true, closeButton: true }
  )
]

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  {
    title: "Свободная проверка",
    items: [
      example(
        "custom",
        "Своя комбинация",
        "Настройте все props, содержимое default slot, RTL-контекст и поведение родителя после close.",
        Object.values(groups).flat(),
        { ...base }
      )
    ]
  }
]

export function parseClasses(raw: string): NonNullable<BadgeProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<BadgeProps["classes"]>
}
