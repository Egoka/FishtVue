import type { IconsProps } from "fishtvue/icons"

export type Key = keyof IconsProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: IconsProps
  samples: Partial<IconsProps>[]
}

export const groups = {
  type: ["type"],
  variant: ["variant"],
  label: ["label"],
  class: ["class"],
  classes: ["classes"],
  style: ["style"]
} as const satisfies Record<string, Key[]>

export const heroIcons = [
  "check",
  "x-mark",
  "user",
  "users",
  "home",
  "cog-6-tooth",
  "bell",
  "envelope",
  "magnifying-glass",
  "plus",
  "minus",
  "chevron-up",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "arrow-up",
  "arrow-down",
  "arrow-left",
  "arrow-right",
  "trash",
  "pencil",
  "eye",
  "eye-slash",
  "lock-closed",
  "lock-open",
  "exclamation-triangle",
  "information-circle",
  "question-mark-circle",
  "check-circle",
  "x-circle"
] as const

export const iconifyExamples = ["mdi:home", "ph:user", "heroicons:camera", "heroicons:camera-solid"] as const
export const variants = ["outline", "solid"] as const

const base: IconsProps = { type: "check", variant: "outline" }

function scenario(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: IconsProps,
  samples: Partial<IconsProps>[] = []
): Scenario {
  return { id, title, description, keys, initial, samples }
}

const singles: Scenario[] = [
  scenario(
    "type",
    "type",
    "Выберите одну из Heroicons curated-набора или введите имя Iconify. Для Heroicons синхронно отрисовывается локальный SVG, Iconify загружается асинхронно.",
    ["type"],
    { ...base },
    [{ type: "home" }, { type: "bell" }, { type: "trash" }, { type: "mdi:home" }, { type: "heroicons:camera-solid" }]
  ),
  scenario(
    "variant",
    "variant",
    "Переключайте outline и solid. Этот prop применяется к локальным Heroicons, типы Iconify управляют стилем через суффикс имени.",
    ["variant"],
    { ...base, variant: "solid" },
    [{ variant: "outline" }, { variant: "solid" }]
  ),
  scenario(
    "label",
    "label",
    "Непустой label задаёт wrapper role=img и aria-label. Пустая строка оставляет иконку декоративной, а SVG остаётся aria-hidden.",
    ["label"],
    { ...base, label: "Подтвердить" },
    [{ label: "Подтвердить" }, { label: "" }]
  ),
  scenario(
    "class",
    "class",
    "Класс применяется к корню i[data-icon]. Здесь задаются размеры и цвет, унаследованный SVG.",
    ["class"],
    { ...base, class: "h-8 w-8 text-emerald-600" }
  ),
  scenario(
    "classes",
    "classes",
    "Настройте classes.root и classes.icon независимо. root эквивалентен class, icon применяется к SVG.",
    ["classes"],
    { ...base, classes: { root: "h-10 w-10 text-blue-600", icon: "drop-shadow-sm" } }
  ),
  scenario(
    "style",
    "style",
    "Проверьте inline style корневого элемента. color наследуется SVG, остальные значения применяются к самому wrapper.",
    ["style"],
    { ...base, style: { color: "#be123c", transform: "rotate(12deg)" } }
  )
]

const combinations: Scenario[] = [
  scenario(
    "variant-comparison",
    "Outline и solid",
    "Сравните обводку и заливку на одной иконке. Для Heroicons выбор variant обновляет SVG сразу.",
    ["type", "variant"],
    { type: "check", variant: "outline" },
    [
      { type: "check", variant: "outline" },
      { type: "check", variant: "solid" },
      { type: "bell", variant: "solid" }
    ]
  ),
  scenario(
    "semantic-label",
    "Семантическая иконка",
    "Для самостоятельной смысловой иконки задайте label. Сравните с декоративным режимом без label и проверьте role, aria-label и aria-hidden.",
    ["type", "label", "variant"],
    {
      type: "trash",
      label: "Удалить строку",
      variant: "outline"
    },
    [
      { type: "trash", label: "Удалить строку", variant: "solid" },
      { type: "information-circle", label: "Информация", variant: "outline" },
      { type: "check", label: "", variant: "solid" }
    ]
  ),
  scenario(
    "sizing-color",
    "Размер и оформление",
    "Сочетайте utility-классы на корне, inline color и transform. SVG растягивается на размер корня и наследует цвет.",
    ["type", "class", "style"],
    {
      type: "bell",
      class: "h-10 w-10",
      style: { color: "#2563eb" }
    },
    [
      { type: "bell", class: "h-5 w-5", style: { color: "#2563eb" } },
      { type: "home", class: "h-12 w-12", style: { color: "#e11d48", transform: "rotate(-8deg)" } }
    ]
  ),
  scenario(
    "iconify",
    "Iconify и суффикс стиля",
    "Введите имя Iconify в формате collection:name. Этот путь загружается асинхронно и может требовать сеть. Для набора Heroicons Iconify используйте префикс heroicons:.",
    ["type", "variant", "label"],
    {
      type: "mdi:home",
      variant: "outline",
      label: "Домой"
    },
    [
      { type: "ph:user", variant: "solid", label: "Профиль" },
      { type: "heroicons:camera", variant: "outline", label: "Камера" },
      { type: "heroicons:camera-solid", variant: "outline", label: "Камера" }
    ]
  ),
  scenario(
    "custom",
    "Своя комбинация",
    "Настройте type, variant, доступное имя, class, classes и inline style в одной секции.",
    Object.values(groups).flat(),
    { ...base }
  )
]

const custom = combinations.pop()!

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseClasses(raw: string): NonNullable<IconsProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new Error("Ожидается объект classes с ключами root и icon.")
  const value = parsed as Record<string, unknown>
  for (const key of ["root", "icon"])
    if (value[key] !== undefined && typeof value[key] !== "string")
      throw new Error(`Значение classes.${key} должно быть строкой.`)
  if (Object.keys(value).some((key) => key !== "root" && key !== "icon"))
    throw new Error("Допустимы только ключи root и icon.")
  return value as NonNullable<IconsProps["classes"]>
}

export function parseStyle(raw: string): NonNullable<IconsProps["style"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Ожидается объект CSSProperties.")
  for (const [key, value] of Object.entries(parsed))
    if (typeof value !== "string" && typeof value !== "number")
      throw new Error(`CSS-свойство ${key} должно иметь строковое или числовое значение.`)
  return parsed as NonNullable<IconsProps["style"]>
}
