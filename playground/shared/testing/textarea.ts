import type { TextareaClassKey, TextareaProps } from "fishtvue/textarea"

export type Key = keyof TextareaProps
export type Value = TextareaProps["modelValue"]
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: TextareaProps
  samples: Value[]
}

export const groups = {
  "Текст и ввод": ["modelValue", "placeholder", "rows", "maxLength", "wrap", "autocomplete"],
  "Подпись и состояния": [
    "label",
    "labelMode",
    "mode",
    "invalid",
    "messageInvalid",
    "required",
    "loading",
    "disabled",
    "clearable",
    "help",
    "id"
  ],
  "Размеры и стили": ["width", "height", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  wrap: ["soft", "hard", "off"],
  autocomplete: ["on", "off", "name", "email", "street-address"],
  mode: ["outlined", "filled", "underlined"],
  labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"]
} satisfies Partial<Record<Key, string[]>>

export const styles = {
  root: "rounded-xl",
  base: "ring-2 ring-emerald-500",
  control: "min-h-32 font-serif",
  label: "font-semibold text-emerald-800",
  message: "font-medium",
  animation: ""
} satisfies NonNullable<TextareaProps["classes"]>

const shortText: Value = "Черновик сообщения"
const longText: Value = "Первая строка\nВторая строка с примером текста\nТретья строка"
const samples: Value[] = [shortText, "", " ", "0", null, undefined]
const base: TextareaProps = { modelValue: "", label: "Комментарий", placeholder: "Напишите сообщение", rows: 3 }

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: TextareaProps,
  values = samples
): Scenario {
  return { id, title, description, keys, initial, samples: values }
}

function single(key: Key, description: string, initial: TextareaProps): Scenario {
  return example(key, key, description, [key], initial)
}

const singles = [
  single(
    "modelValue",
    "Задавайте текст снаружи и вводите его в поле. Сравните пустую строку, пробел, null и undefined.",
    {
      ...base,
      modelValue: shortText
    }
  ),
  single("placeholder", "Измените подсказку и проверьте её вид при фокусе и после ввода.", base),
  single("rows", "Проверьте стартовую высоту области ввода и изменение числа видимых строк.", { ...base, rows: 5 }),
  single("maxLength", "Введите текст до лимита, затем попробуйте добавить ещё символы.", { ...base, maxLength: 40 }),
  single("wrap", "Сравните soft, hard и off для длинной строки.", { ...base, wrap: "soft" }),
  single("autocomplete", "Выберите значение native autocomplete и проверьте атрибут в DOM.", {
    ...base,
    autocomplete: "off"
  }),
  single("label", "Измените подпись и проверьте связь с textarea.", base),
  single("labelMode", "Сравните поведение подписи для пустого поля, фокуса и введённого текста.", {
    ...base,
    labelMode: "offsetDynamic"
  }),
  single("mode", "Сравните outlined, filled и underlined.", { ...base, mode: "outlined" }),
  single("invalid", "Включите ошибочное состояние, затем введите текст и проверьте сброс invalid.", {
    ...base,
    invalid: true,
    messageInvalid: "Проверьте введённое сообщение"
  }),
  single("messageInvalid", "Измените текст ошибки и проверьте live-region.", {
    ...base,
    invalid: true,
    messageInvalid: "Обязательное поле"
  }),
  single("required", "Проверьте отметку обязательности и ввод текста.", { ...base, required: true }),
  single("loading", "Проверьте индикатор загрузки и доступность ввода.", { ...base, loading: true }),
  single("disabled", "Попробуйте изменить заблокированное поле мышью и клавиатурой.", {
    ...base,
    modelValue: shortText,
    disabled: true
  }),
  single("clearable", "Очистите текст кнопкой рядом с полем и сравните change:modelValue.", {
    ...base,
    modelValue: shortText,
    clearable: true
  }),
  single("help", "Откройте подсказку со значка и проверьте её текст.", {
    ...base,
    help: "Добавьте детали, которые помогут разобраться в обращении"
  }),
  single("id", "Измените id и проверьте значение атрибута у native textarea.", { ...base, id: "feedback" }),
  single("width", "Задайте ширину контейнера и проверьте переполнение длинного текста.", { ...base, width: "full" }),
  single("height", "Задайте высоту контейнера и сравните её с количеством строк.", { ...base, height: "full" }),
  single("class", "Добавьте классы корневому элементу InputLayout.", { ...base, class: "shadow-lg" }),
  single("classes", "Переопределите стили поля, textarea, подписи и сообщения раздельно.", {
    ...base,
    modelValue: shortText,
    classes: styles
  })
]

const combinations = [
  example(
    "feedback",
    "Ошибка при отправке отзыва",
    "Сочетайте required, invalid и сообщение ошибки. Ввод должен сбрасывать invalid через v-model.",
    ["required", "invalid", "messageInvalid", "rows"],
    {
      ...base,
      modelValue: "",
      required: true,
      invalid: true,
      messageInvalid: "Введите описание",
      rows: 4
    }
  ),
  example(
    "limited",
    "Ограниченный комментарий",
    "Проверьте подсчёт символов, лимит длины и реакцию на вставку длинного текста.",
    ["modelValue", "maxLength", "rows", "placeholder"],
    {
      ...base,
      modelValue: "Короткий комментарий",
      maxLength: 60,
      rows: 4
    }
  ),
  example(
    "floating-label",
    "Плавающая подпись",
    "Сравните labelMode и mode во время focus, blur и ввода многострочного текста.",
    ["label", "labelMode", "mode", "modelValue"],
    {
      ...base,
      labelMode: "dynamic",
      mode: "filled",
      modelValue: "Текст уже есть"
    }
  ),
  example(
    "read-only",
    "Заблокированное поле с подсказкой",
    "Покажите сохранённое значение вместе с disabled и help.",
    ["modelValue", "disabled", "help", "rows"],
    {
      ...base,
      modelValue: longText,
      disabled: true,
      help: "Изменить комментарий может только автор",
      rows: 5
    }
  ),
  example(
    "slots",
    "Слоты before и after",
    "Изучите slot-props invalid и focused. Кнопка в after slot вызывает clear().",
    ["modelValue", "invalid", "maxLength", "classes"],
    {
      ...base,
      modelValue: "Текст со слотами",
      invalid: true,
      maxLength: 120,
      classes: { before: "text-emerald-700", after: "text-xs", control: "min-h-28" }
    }
  ),
  example(
    "wide-draft",
    "Большой черновик",
    "Проверьте ширину, высоту, wrap и многострочное значение вместе.",
    ["modelValue", "width", "height", "rows", "wrap"],
    {
      ...base,
      modelValue: longText,
      width: "full",
      height: "full",
      rows: 6,
      wrap: "hard"
    }
  )
]

const useCases = [
  example(
    "contact-message",
    "Сообщение в поддержку",
    "Обязательный текст с подсказкой, лимитом длины и подтверждением ошибки через ввод.",
    ["required", "maxLength", "help", "invalid", "messageInvalid"],
    {
      ...base,
      required: true,
      maxLength: 500,
      help: "Не указывайте данные банковской карты",
      invalid: true,
      messageInvalid: "Опишите проблему"
    }
  ),
  example(
    "bio",
    "Короткое описание профиля",
    "Проверьте компактный лимит, несколько строк и счётчик символов в after slot.",
    ["modelValue", "rows", "maxLength", "placeholder"],
    {
      ...base,
      label: "О себе",
      modelValue: "",
      rows: 3,
      maxLength: 160,
      placeholder: "Коротко расскажите о себе"
    }
  ),
  example(
    "draft",
    "Редактирование черновика",
    "Сравните сохранённый многострочный текст, autocomplete и очистку.",
    ["modelValue", "rows", "autocomplete", "clearable"],
    {
      ...base,
      modelValue: longText,
      rows: 5,
      autocomplete: "off",
      clearable: true
    }
  ),
  example(
    "pending",
    "Сохранение в процессе",
    "Проверьте состояние loading на заполненном поле с required и help.",
    ["modelValue", "loading", "required", "help"],
    {
      ...base,
      modelValue: shortText,
      loading: true,
      required: true,
      help: "Сохранение изменений"
    }
  )
]

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Комбинации", items: combinations },
  { title: "Сценарии использования", items: useCases },
  {
    title: "Свободная проверка",
    items: [
      example(
        "custom",
        "Своя комбинация",
        "Меняйте текст и параметры поля в любых сочетаниях. Крестик рядом с prop убирает его значение.",
        Object.values(groups).flat(),
        { ...base },
        samples
      )
    ]
  }
]

const classKeys: (TextareaClassKey | "root")[] = [
  "root",
  "base",
  "control",
  "label",
  "help",
  "message",
  "before",
  "after",
  "animation"
]

export function parseTextareaClasses(raw: string): NonNullable<TextareaProps["classes"]> {
  const value: unknown = JSON.parse(raw)
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([key, classes]) => classKeys.includes(key as TextareaClassKey | "root") && typeof classes === "string"
    )
  )
    return value as NonNullable<TextareaProps["classes"]>
  throw new Error("Укажите объект со строками классов для ключей Textarea и InputLayout.")
}

export function formatTextareaValue(value: Value): string {
  if (value === undefined) return "undefined"
  if (value === null) return "null"
  return JSON.stringify(value)
}
