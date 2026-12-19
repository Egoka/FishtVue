import type { AlertProps } from "fishtvue/alert"

export type Key = keyof AlertProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: AlertProps
  samples: Partial<AlertProps>[]
}

export const groups = {
  "Модель и содержание": ["modelValue", "type", "title", "subtitle", "size", "position"],
  "Поведение и размещение": ["displayTime", "closeButton", "animated", "teleport"],
  Стилизация: ["class", "classes", "style"]
} satisfies Record<string, Key[]>

export const choices = {
  type: ["success", "warning", "info", "error", "neutral"],
  size: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"],
  position: ["top", "bottom", "center", "start", "end"],
  teleport: [false, "body", "#alert-teleport-target"]
} satisfies Partial<Record<Key, readonly (string | boolean)[]>>

const base: AlertProps = {
  modelValue: true,
  type: "info",
  title: "Профиль сохранён",
  subtitle: "Изменения применены. Вы можете продолжить работу.",
  size: "md",
  position: "top",
  teleport: false,
  displayTime: 0,
  animated: true,
  closeButton: true
}

const samples: Partial<AlertProps>[] = [
  { type: "success", title: "Оплата прошла", subtitle: "Заказ № 2048 оформлен.", displayTime: 3000 },
  { type: "warning", title: "Сессия истекает", subtitle: "Сохраните изменения перед выходом.", closeButton: true },
  {
    type: "error",
    title: "Не удалось загрузить данные",
    subtitle: "Проверьте соединение и повторите попытку.",
    position: "bottom"
  },
  { type: "neutral", title: "Черновик сохранён", subtitle: "Последнее сохранение только что.", size: "sm" }
]

function example(id: string, title: string, description: string, keys: Key[], initial: AlertProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<AlertProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as AlertProps)
}

const singles: Scenario[] = [
  single(
    "modelValue",
    "Включайте и скрывайте alert внешней моделью. Сравните управляющие кнопки с update:modelValue от close.",
    false
  ),
  single("type", "Сравните цвет, иконку, role и aria-live для success, warning, info, error и neutral.", "warning"),
  single("title", "Измените заголовок. Он выводится как текст и не интерпретирует HTML.", "Данные обновлены"),
  single(
    "subtitle",
    "Проверьте обычный текст и безопасные HTML-теги. Значение проходит встроенный sanitizer; для собственного rich content включите slot.",
    "<strong>Изменения сохранены</strong><br>Можно закрыть это сообщение."
  ),
  single("size", "Сравните ширину карточки от xs до 7xl на узком и широком экране.", "lg"),
  single(
    "position",
    "Позиция определяет направление появления template-alert. Для размещения toast выберите позицию в том же сценарии.",
    "bottom"
  ),
  single(
    "displayTime",
    "Задайте время auto-dismiss в миллисекундах. Значение 0 отключает таймер и показывает кнопку закрытия.",
    2000,
    { closeButton: false }
  ),
  single("closeButton", "Покажите или скройте кнопку закрытия при настроенном таймере.", false, { displayTime: 5000 }),
  single("animated", "Отключите directional-анимацию появления и закрытия.", false),
  single(
    "teleport",
    "Prop используется при вызове openAlert. Создайте toast в body или в отдельной DOM-цели ниже.",
    "#alert-teleport-target",
    { modelValue: false }
  ),
  single("class", "Добавьте класс корневому элементу data-alert.", "ring-2 ring-emerald-500"),
  single("classes", "Настройте body, icon, content, title, subtitle и close по отдельности.", {
    body: "rounded-xl shadow-lg",
    title: "text-lg",
    close: "ps-5"
  }),
  single("style", "Добавьте inline CSSProperties на карточку, например borderRadius или maxWidth.", {
    borderRadius: "18px",
    maxWidth: "28rem"
  })
]

const combinations: Scenario[] = [
  example(
    "types",
    "Варианты оформления и доступность",
    "Сравните пять типов. error и warning используют role=alert с aria-live=assertive, остальные — role=status с aria-live=polite. Все варианты задают aria-atomic.",
    ["type", "title", "subtitle", "closeButton"],
    { ...base, closeButton: true }
  ),
  example(
    "auto-dismiss",
    "Auto-dismiss и модель",
    "Покажите alert с таймером 1800 мс. Проверьте displayTime, isVisible и событие update:modelValue(false) после автоматического закрытия. Кнопка закрытия выключена.",
    ["modelValue", "displayTime", "animated", "type"],
    { ...base, modelValue: true, displayTime: 1800, closeButton: false }
  ),
  example(
    "manual-close",
    "Закрытие кнопкой и через API",
    "Закройте alert крестиком, внешним переключателем или exposed close(). Каждый путь обновляет модель и журнал события.",
    ["modelValue", "closeButton", "displayTime"],
    { ...base, modelValue: true, closeButton: true, displayTime: 0 }
  ),
  example(
    "placement",
    "Programmatic toast и Teleport",
    "Откройте копию alert через openAlert. Выберите положение стека и цель body или #alert-teleport-target. Каждое уведомление закрывается независимо от template-alert.",
    ["type", "position", "teleport", "displayTime", "closeButton"],
    { ...base, modelValue: false, displayTime: 4000, closeButton: true, teleport: "#alert-teleport-target" }
  ),
  example(
    "slots",
    "Default и subtitle slots",
    "Default slot добавляет контент под subtitle. Scoped slot subtitle заменяет prop целиком. Отключите slot, чтобы проверить sanitized fallback.",
    ["title", "subtitle", "type"],
    { ...base, title: "Файл готов", subtitle: "Путь: <code>/exports/report.csv</code>" }
  ),
  example(
    "rtl",
    "Логические стороны и RTL",
    "Переключите направление контейнера и выберите start/end. Логическая сторона зеркалится, в отличие от top/bottom/center.",
    ["position", "type", "animated"],
    { ...base, position: "start", type: "success" }
  ),
  example(
    "hidden",
    "Закрытое состояние",
    "Снимите modelValue и проверьте, что alert удалён из визуального дерева. Откройте его снова родительской кнопкой.",
    ["modelValue", "displayTime"],
    { ...base, modelValue: false }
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
        "Настраивайте все props, видимость, slots и programmatic toast. Сравнивайте aria-role, таймер, модель и события.",
        Object.values(groups).flat(),
        { ...base }
      )
    ]
  }
]

export function parseClasses(raw: string): NonNullable<AlertProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<AlertProps["classes"]>
}

export function parseStyle(raw: string): NonNullable<AlertProps["style"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new TypeError("Ожидается объект CSSProperties.")
  return parsed as NonNullable<AlertProps["style"]>
}
