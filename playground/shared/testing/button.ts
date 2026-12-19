import type { ButtonProps } from "fishtvue/button"

export type Key = keyof ButtonProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: ButtonProps
  samples: Partial<ButtonProps>[]
  startSlot?: boolean
  endSlot?: boolean
}

export const groups = {
  "Внешний вид": ["variant", "color", "size", "rounded", "class", "classes"],
  "Поведение и доступность": ["type", "icon", "iconPosition", "disabled", "loading", "ariaLabel", "as"]
} satisfies Record<string, Key[]>

export const choices: Partial<Record<Key, string[]>> = {
  variant: ["primary", "outline", "ghost"],
  color: ["theme", "neutral", "creative", "destructive"],
  size: ["xs", "sm", "md", "lg", "xl"],
  rounded: ["none", "md", "lg", "full"],
  iconPosition: ["start", "end"],
  type: ["button", "submit", "reset", "icon"],
  as: ["button", "a", "div"]
}

export const styles: NonNullable<ButtonProps["classes"]> = {
  icon: "text-emerald-700 dark:text-emerald-300",
  loading: "opacity-80"
}

const base: ButtonProps = { variant: "primary", color: "theme", size: "md", rounded: "md" }
const styleSamples: Partial<ButtonProps>[] = [
  { variant: "primary", color: "theme" },
  { variant: "outline", color: "neutral" },
  { variant: "ghost", color: "destructive" }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: ButtonProps,
  samples: Partial<ButtonProps>[] = styleSamples,
  slots: Pick<Scenario, "startSlot" | "endSlot"> = {}
): Scenario {
  return { id, title, description, keys, initial, samples, ...slots }
}

function single(key: Key, description: string, initial: ButtonProps, samples?: Partial<ButtonProps>[]): Scenario {
  return example(key, key, description, [key], { ...base, ...initial }, samples)
}

const singles: Scenario[] = [
  single("variant", "Сравните primary, outline и ghost и проверьте, как вариант влияет на hover и focus.", {
    variant: "outline"
  }),
  single("color", "Переключайте цветовые темы во всех вариантах кнопки.", { color: "creative" }),
  single("size", "Сравните размеры xs–xl и проверьте размер icon-only кнопки.", { size: "lg" }),
  single("rounded", "Измените форму углов от квадратной до круглой.", { rounded: "full" }),
  single("class", "Добавьте классы корневому элементу data-button.", { class: "min-w-40 shadow-lg" }),
  single("classes", "Переопределите стили вложенных icon и loading компонентов.", { classes: styles }),
  single(
    "type",
    "Сравните button, submit, reset и icon. Для submit и reset работает небольшая тестовая форма.",
    {
      type: "submit"
    },
    [{ type: "button" }, { type: "submit" }, { type: "reset" }]
  ),
  single("icon", "Выберите иконку и наблюдайте её положение рядом с содержимым.", { icon: "heroicons:plus" }),
  single("iconPosition", "Переключайте logical start/end. Направление учитывает RTL.", {
    icon: "heroicons:arrow-right",
    iconPosition: "start"
  }),
  single("disabled", "Попробуйте нажать кнопку и сравните click-счётчик для disabled и активного состояния.", {
    disabled: true
  }),
  single("loading", "Проверьте индикатор загрузки с коротким текстом и иконкой.", {
    loading: true,
    icon: "heroicons:arrow-right"
  }),
  single("ariaLabel", "Для icon-only кнопки задайте явное доступное имя и проверьте его в accessibility tree.", {
    type: "icon",
    icon: "heroicons:trash",
    ariaLabel: "Удалить запись"
  }),
  single("as", "Сравните корень button, ссылку и div с ролью button. У ссылки задан локальный якорь.", { as: "a" })
]

const combinations: Scenario[] = [
  example(
    "icon-accessible",
    "Доступная icon-only кнопка",
    "Сравните явный ariaLabel и fallback по имени иконки. Slot default становится текстом tooltip. Проверьте tab/focus и click.",
    ["type", "icon", "ariaLabel", "size", "color"],
    { ...base, type: "icon", icon: "heroicons:trash", ariaLabel: "Удалить файл", size: "lg", color: "destructive" }
  ),
  example(
    "loading-disabled",
    "Загрузка и блокировка",
    "Сочетайте loading, disabled, иконку и вариант. Сравните индикатор, aria/native disabled и отсутствие click-события.",
    ["loading", "disabled", "icon", "variant", "color"],
    { ...base, loading: true, disabled: true, icon: "heroicons:arrow-right", variant: "outline", color: "neutral" }
  ),
  example(
    "slots",
    "Композиция через start и end slots",
    "Включайте и выключайте содержимое slot'ов до/после текста и иконки. Сравните их порядок при разных iconPosition.",
    ["icon", "iconPosition", "variant"],
    { ...base, icon: "heroicons:arrow-right", iconPosition: "end", variant: "outline" },
    styleSamples,
    { startSlot: true, endSlot: true }
  ),
  example(
    "polymorphic",
    "Полиморфный корневой элемент",
    "Переключайте button, a и div. Проверьте role, tabindex, href и aria-disabled на не-нативной кнопке.",
    ["as", "disabled", "variant", "ariaLabel"],
    { ...base, as: "div", disabled: false, variant: "ghost", ariaLabel: "Открыть панель" }
  ),
  example(
    "form-actions",
    "Кнопки submit и reset",
    "Измените тестовое поле и сравните click с событиями submit/reset. Обработчик формы предотвращает переход и показывает результат.",
    ["type", "variant", "disabled", "loading"],
    { ...base, type: "submit", variant: "primary", disabled: false, loading: false },
    [{ type: "submit" }, { type: "reset" }, { type: "button" }]
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настраивайте все props, slot-содержимое и внешний тег. Проверяйте доступное имя, состояние, click payload и методы focus/blur.",
  Object.values(groups).flat(),
  { ...base, icon: "heroicons:arrow-right" },
  styleSamples,
  { startSlot: true, endSlot: true }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Сочетания и действия", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseButtonClasses(raw: string): NonNullable<ButtonProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  for (const [key, value] of Object.entries(parsed)) {
    if (key !== "icon" && key !== "loading") throw new TypeError(`Неизвестный ключ classes: ${key}.`)
    if (typeof value !== "string") throw new TypeError(`Значение classes.${key} должно быть строкой.`)
  }
  return parsed as NonNullable<ButtonProps["classes"]>
}
