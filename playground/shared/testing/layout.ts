import type { InputLayoutProps } from "fishtvue/inputlayout"

export type Key = keyof InputLayoutProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: InputLayoutProps
  samples: Partial<InputLayoutProps>[]
}

export const groups = {
  value: ["value"],
  hasValue: ["hasValue"],
  mode: ["mode"],
  id: ["id"],
  label: ["label"],
  labelMode: ["labelMode"],
  invalid: ["invalid"],
  messageInvalid: ["messageInvalid"],
  required: ["required"],
  loading: ["loading"],
  disabled: ["disabled"],
  help: ["help"],
  clearable: ["clearable"],
  width: ["width"],
  height: ["height"],
  class: ["class"],
  classes: ["classes"],
  offsetTop: ["offsetTop"]
} as const satisfies Record<string, Key[]>

export const choices = {
  mode: ["outlined", "filled", "underlined"],
  labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"]
} as const

const base: InputLayoutProps = { value: "", label: "Имя", labelMode: "offsetDynamic" }

function scenario(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: InputLayoutProps,
  samples: Partial<InputLayoutProps>[] = []
): Scenario {
  return { id, title, description, keys, initial, samples }
}

const singles: Scenario[] = [
  scenario(
    "value",
    "value",
    "Значение используется для clearable/copy-поведения. Это демо-контрол, он не создаёт собственную v-model.",
    ["value"],
    { ...base }
  ),
  scenario(
    "hasValue",
    "hasValue",
    "Управляет floating-состоянием label. Режим «авто» в настройках связывает состояние с текстом контрола.",
    ["hasValue"],
    { ...base, value: "Анна", hasValue: true },
    [
      { value: "", hasValue: false },
      { value: "Анна", hasValue: true }
    ]
  ),
  scenario(
    "mode",
    "mode",
    "Сравните outlined, filled и underlined, не меняя содержимое поля.",
    ["mode"],
    { ...base, mode: "outlined" },
    [{ mode: "outlined" }, { mode: "filled" }, { mode: "underlined" }]
  ),
  scenario("id", "id", "Задаёт явный id для control. Без него компонент создаёт стабильный id через useId().", ["id"], {
    ...base,
    id: "profile-name"
  }),
  scenario(
    "label",
    "label",
    "Текст Label автоматически связывается с id default-slot control.",
    ["label"],
    { ...base, label: "Ваше имя" },
    [{ label: "Имя" }, { label: "" }]
  ),
  scenario(
    "labelMode",
    "labelMode",
    "Проверьте шесть режимов label и их реакцию на пустой/заполненный control.",
    ["labelMode"],
    { ...base, labelMode: "dynamic" },
    [
      { labelMode: "offsetDynamic" },
      { labelMode: "offsetStatic" },
      { labelMode: "dynamic" },
      { labelMode: "static" },
      { labelMode: "vanishing" },
      { labelMode: "none" }
    ]
  ),
  scenario(
    "invalid",
    "invalid",
    "Показывает состояние ошибки и aria-live регион. Disabled отключает invalid-индикатор.",
    ["invalid"],
    { ...base, invalid: true, messageInvalid: "Проверьте значение" },
    [{ invalid: false }, { invalid: true }]
  ),
  scenario(
    "messageInvalid",
    "messageInvalid",
    "Текст ошибки отображается как текстовый узел. Богатую безопасную разметку можно задать messageInvalid slot.",
    ["messageInvalid"],
    { ...base, invalid: true, messageInvalid: "Поле обязательно" }
  ),
  scenario(
    "required",
    "required",
    "Required-маркер передаётся Label, а тестовый input получает native required.",
    ["required"],
    { ...base, required: true }
  ),
  scenario("loading", "loading", "Добавляет spinner после control без блокировки остального layout.", ["loading"], {
    ...base,
    loading: true
  }),
  scenario(
    "disabled",
    "disabled",
    "Disabled отключает invalid и показывает copy-действие для непустого значения.",
    ["disabled"],
    { ...base, value: "Только для чтения", disabled: true, invalid: true, messageInvalid: "Disabled скрывает ошибку" }
  ),
  scenario(
    "help",
    "help",
    "Добавляет help trigger и FixWindow. Содержимое можно заменить безопасным help slot.",
    ["help"],
    { ...base, help: "Используйте имя из паспорта" }
  ),
  scenario(
    "clearable",
    "clearable",
    "Очистка работает для непустого значения и отправляет событие clear без payload.",
    ["clearable"],
    { ...base, value: "Очистить меня", clearable: true }
  ),
  scenario(
    "width",
    "width",
    "Принимает число в пикселях или CSS-строку, например 320px, 24rem и 100%.",
    ["width"],
    { ...base, width: 320 },
    [{ width: 280 }, { width: "24rem" }, { width: "100%" }]
  ),
  scenario(
    "height",
    "height",
    "Задаёт высоту корня и слотов before/after. Число трактуется как пиксели.",
    ["height"],
    { ...base, height: 52 },
    [{ height: 38 }, { height: 52 }, { height: "3.5rem" }]
  ),
  scenario(
    "class",
    "class",
    "Пользовательские классы применяются к корню data-input-layout. Рамка редактируется отдельно через classes.base.",
    ["class"],
    { ...base, class: "shadow-sm" }
  ),
  scenario(
    "classes",
    "classes",
    "Настраивает внутренние классы и aspect-ключ animation. Пустая строка отключает анимацию.",
    ["classes"],
    { ...base, classes: { base: "rounded-xl", label: "text-xs", animation: "" } }
  ),
  scenario(
    "offsetTop",
    "offsetTop",
    "Добавляет вертикальный scroll margin для поля ошибки. Поддерживаются px-число, CSS-строка и getter.",
    ["offsetTop"],
    { ...base, offsetTop: 72 },
    [{ offsetTop: 0 }, { offsetTop: 72 }, { offsetTop: "96px" }]
  )
]

const combinations: Scenario[] = [
  scenario(
    "style-modes",
    "Визуальные режимы",
    "Сопоставьте режимы оформления с floating label в пустом и заполненном состоянии.",
    ["mode", "labelMode", "hasValue", "value"],
    {
      ...base,
      mode: "outlined",
      labelMode: "offsetDynamic",
      value: "",
      hasValue: false
    },
    [
      { mode: "outlined", labelMode: "offsetDynamic", value: "", hasValue: false },
      { mode: "filled", labelMode: "offsetDynamic", value: "Анна", hasValue: true },
      { mode: "underlined", labelMode: "static", value: "Анна", hasValue: true }
    ]
  ),
  scenario(
    "validation",
    "Required и ошибка",
    "Проверьте required-маркер, invalid-контур, текстовую ошибку и её assertive live region.",
    ["required", "invalid", "messageInvalid", "disabled"],
    {
      ...base,
      required: true,
      invalid: true,
      messageInvalid: "Введите корректный email",
      disabled: false
    },
    [
      { required: true, invalid: true, messageInvalid: "Поле обязательно", disabled: false },
      { required: true, invalid: true, messageInvalid: "Поле только для просмотра", disabled: true }
    ]
  ),
  scenario(
    "help-and-slots",
    "Help, error и adornment slots",
    "Сочетайте before/after adornments, tooltip help и rich slots. Содержимое prop рендерится текстом.",
    ["help", "messageInvalid", "invalid"],
    {
      ...base,
      value: "name@example.com",
      help: "Рабочий адрес",
      invalid: true,
      messageInvalid: "Адрес уже используется"
    }
  ),
  scenario(
    "loading-disabled",
    "Loading и disabled",
    "Проверьте spinner, disabled-стили и переключение trailing-действия между loading и copy.",
    ["loading", "disabled", "value"],
    {
      ...base,
      value: "Сохранённое значение",
      loading: true,
      disabled: true
    },
    [
      { loading: true, disabled: false, value: "" },
      { loading: false, disabled: true, value: "Сохранённое значение" }
    ]
  ),
  scenario(
    "clear-event",
    "Очистка и модель host",
    "Нативный control принадлежит родителю. Кнопка clear эмитит событие, sandbox очищает значение и обновляет hasValue.",
    ["clearable", "value", "hasValue"],
    {
      ...base,
      value: "Черновик",
      hasValue: true,
      clearable: true
    }
  ),
  scenario(
    "adaptive-adornments",
    "Адаптивные before/after слоты",
    "Измерьте ширину слотов и посмотрите, как ResizeObserver задаёт внутренние отступы поля. Меняйте текст и высоту.",
    ["width", "height"],
    {
      ...base,
      value: "12345",
      width: "100%",
      height: 48
    },
    [
      { width: "100%", height: 38 },
      { width: "100%", height: 56 }
    ]
  ),
  scenario(
    "layout-sizing",
    "Размеры и sticky header",
    "Сочетайте width, height, offsetTop и classes. Значение offsetTop можно передать числом, строкой или getter-функцией.",
    ["width", "height", "offsetTop", "classes"],
    {
      ...base,
      width: "28rem",
      height: 52,
      offsetTop: 80,
      classes: { base: "rounded-lg border-2", message: "font-medium" }
    }
  ),
  scenario(
    "custom",
    "Своя комбинация",
    "Настройте все props, контрольное значение, слоты и поведение clear в одной секции.",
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

const classKeys = new Set(["root", "base", "label", "help", "message", "before", "after", "animation"])

export function parseClasses(raw: string): NonNullable<InputLayoutProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Ожидается объект classes.")
  for (const [key, value] of Object.entries(parsed)) {
    if (!classKeys.has(key)) throw new Error(`Неизвестный ключ classes.${key}.`)
    if (typeof value !== "string") throw new Error(`Значение classes.${key} должно быть строкой.`)
  }
  return parsed as NonNullable<InputLayoutProps["classes"]>
}

export function parseDimension(raw: string): InputLayoutProps["width"] {
  const value = raw.trim()
  if (!value) return undefined
  return /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : value
}
