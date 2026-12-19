import type { DialogProps, DialogClassKey } from "fishtvue/dialog"

export type Key = keyof DialogProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: DialogProps
  samples: Partial<DialogProps>[]
}

export const groups = {
  "Модель и отображение": ["modelValue", "size", "position", "animated"],
  "Закрытие и размещение": ["closeButton", "margin", "closeOnBackdrop", "teleport"],
  "Доступность и фокус": ["ariaLabel", "ariaLabelledby", "ariaDescribedby", "initialFocus", "returnFocus"],
  Стили: ["class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  size: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"],
  position: ["center", "top", "bottom", "left", "right", "top-left", "top-right", "bottom-left", "bottom-right"],
  teleport: ["body", "inline", "#dialog-teleport-target"]
} satisfies Partial<Record<Key, string[]>>

const base: DialogProps = {
  modelValue: false,
  size: "md",
  position: "center",
  animated: true,
  closeButton: false,
  margin: true,
  closeOnBackdrop: true,
  teleport: false,
  ariaLabelledby: "dialog-title",
  ariaDescribedby: "dialog-description",
  returnFocus: true
}

const samples: Partial<DialogProps>[] = [
  { size: "sm", position: "center", closeButton: true },
  { size: "lg", position: "right", margin: true, animated: true },
  { size: "md", closeOnBackdrop: false, initialFocus: "[data-cancel]", returnFocus: true }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: DialogProps,
  presets = samples
): Scenario {
  return { id, title, description, keys, initial, samples: presets }
}

function single(key: Key, description: string, value: unknown, initial: Partial<DialogProps> = {}): Scenario {
  const id = key
  const accessibleDefaults =
    key === "ariaLabel" ? { ariaLabelledby: undefined } : key === "ariaLabelledby" ? { ariaLabel: undefined } : {}
  const ariaIds =
    key === "ariaLabelledby" || key === "ariaDescribedby"
      ? {
          ariaLabelledby: key === "ariaLabelledby" ? `${id}-title` : "dialog-title",
          ariaDescribedby: key === "ariaDescribedby" ? `${id}-description` : "dialog-description"
        }
      : {}
  return example(id, key, description, [key], {
    ...base,
    ...accessibleDefaults,
    ...ariaIds,
    ...initial,
    [key]: value
  } as DialogProps)
}

const singles: Scenario[] = [
  single(
    "modelValue",
    "Переключайте контролируемую видимость. Открытие и действия внутри слота эмитят update:modelValue.",
    false
  ),
  single("size", "Сравните ширину карточки от xs до 7xl. Откройте диалог, чтобы увидеть размер на экране.", "lg"),
  single(
    "position",
    "Проверьте center, края и углы окна. Для off-center позиций margin задаёт отступ от границы.",
    "top-right"
  ),
  single("animated", "Отключите directional-анимацию и сравните открытие при разных position.", false),
  single("closeButton", "Покажите встроенную кнопку закрытия и сравните её с кнопкой в scoped slot.", true),
  single("margin", "В off-center позиции включайте и убирайте внутренний отступ карточки от края экрана.", false, {
    position: "right"
  }),
  single(
    "closeOnBackdrop",
    "Проверьте закрытие кликом по подложке. При false закрывайте крестиком, кнопкой слота или Escape.",
    false
  ),
  single(
    "teleport",
    "Сравните рендер в body, inline и в элемент с id dialog-teleport-target.",
    "#dialog-teleport-target"
  ),
  single("class", "Задайте классы корневому элементу data-dialog и проверьте их в DOM.", "ring-2 ring-emerald-500"),
  single("classes", "Переопределите root, content, backdrop и close независимо через карту классов.", {
    root: "ring-2 ring-violet-500",
    content: "rounded-2xl",
    backdrop: "bg-sky-900/20",
    close: "text-rose-600"
  }),
  single(
    "ariaLabel",
    "Задайте имя через aria-label. В этом сценарии aria-labelledby отключён, чтобы атрибуты не конфликтовали.",
    "Sandbox dialog"
  ),
  single(
    "ariaLabelledby",
    "Свяжите диалог с заголовком из default slot через aria-labelledby.",
    "ariaLabelledby-title",
    { ariaLabelledby: "ariaLabelledby-title" }
  ),
  single(
    "ariaDescribedby",
    "Свяжите диалог с текстом описания через aria-describedby.",
    "ariaDescribedby-description",
    { ariaDescribedby: "ariaDescribedby-description" }
  ),
  single(
    "initialFocus",
    "Откройте диалог и проверьте автоматический фокус на выбранном CSS-селектором элементе.",
    "#dialog-initial-focus"
  ),
  single(
    "returnFocus",
    "Отключите возврат фокуса на trigger после закрытия, затем сравните с включённым значением.",
    false
  )
]

const combinations: Scenario[] = [
  example(
    "confirmation",
    "Подтверждение с фокусом на отмене",
    "Сочетает accessible name и description, scoped closeDialog, встроенную кнопку и initialFocus на безопасном действии.",
    ["size", "closeButton", "ariaLabelledby", "ariaDescribedby", "initialFocus", "returnFocus"],
    { ...base, size: "sm", closeButton: true, initialFocus: "#dialog-cancel", returnFocus: true }
  ),
  example(
    "edge-sheet",
    "Боковая панель без отступа",
    "Сравните правое положение, полноширинный размер, анимацию направления и закрытие по подложке.",
    ["position", "size", "margin", "animated", "closeOnBackdrop"],
    { ...base, position: "right", size: "xl", margin: false, animated: true, closeOnBackdrop: true }
  ),
  example(
    "backdrop-locked",
    "Защита от случайного закрытия",
    "Подложка не закрывает окно. Проверьте Escape, встроенный close button и update:modelValue.",
    ["closeOnBackdrop", "closeButton", "modelValue", "returnFocus"],
    { ...base, closeOnBackdrop: false, closeButton: true, initialFocus: "#dialog-primary", returnFocus: true }
  ),
  example(
    "teleport-target",
    "Пользовательская Teleport-цель",
    "Переключайте inline, body и выделенный target. Содержимое и focus management сохраняются при смене места рендера.",
    ["teleport", "position", "size", "classes"],
    {
      ...base,
      teleport: "#dialog-teleport-target",
      position: "bottom-right",
      size: "lg",
      classes: { content: "border-2 border-indigo-500" }
    }
  ),
  example(
    "accessible-name",
    "Имя и описание для assistive technology",
    "Сравните aria-label с aria-labelledby. aria-describedby остаётся связанным с текстом из default slot.",
    ["ariaLabel", "ariaDescribedby", "position", "size"],
    {
      ...base,
      ariaLabelledby: undefined,
      ariaLabel: "Редактирование профиля",
      ariaDescribedby: "accessible-name-description",
      size: "md"
    }
  ),
  example(
    "scoped-slots",
    "Scoped slot и изменяемый фон",
    "Кнопка в default slot получает closeDialog. Именованный background slot заменяет backdrop presentation.",
    ["closeButton", "closeOnBackdrop", "classes", "animated"],
    { ...base, closeButton: true, closeOnBackdrop: true, animated: false }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настройте все props, содержимое слотов, focus management и Teleport. Сверяйте DOM, emitted model и активный элемент.",
  Object.values(groups).flat(),
  { ...base, closeButton: true }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseClasses(raw: string): Partial<Record<DialogClassKey | "root", string | string[]>> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  for (const [key, value] of Object.entries(parsed)) {
    if (!["root", "content", "backdrop", "close"].includes(key))
      throw new TypeError(`Неизвестный ключ classes: ${key}.`)
    if (typeof value !== "string" && (!Array.isArray(value) || !value.every((item) => typeof item === "string"))) {
      throw new TypeError(`Класс ${key} должен быть строкой или массивом строк.`)
    }
  }
  return parsed as Partial<Record<DialogClassKey | "root", string | string[]>>
}
