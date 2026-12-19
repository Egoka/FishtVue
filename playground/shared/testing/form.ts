import type { FormProps, FormStructure } from "fishtvue/form"

export type Key = keyof FormProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: FormProps
  values: Record<string, unknown>
  samples: Record<string, unknown>[]
}

export const groups = {
  "Поля и модель": ["structure", "formFields"],
  "Поведение формы": ["name", "mode", "labelMode", "modeValidate", "submitButton", "disabled", "autocomplete"],
  "Стили и native-атрибуты": ["class", "classes", "action", "method", "enctype", "nativeSubmit"]
} satisfies Record<string, Key[]>

export const choices: Partial<Record<Key, string[]>> = {
  mode: ["outlined", "filled", "underlined", "none"],
  labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"],
  modeValidate: ["onSubmit", "onChange", "onInput"],
  autocomplete: ["on", "off"],
  method: ["get", "post", "dialog"]
}

export const styles: NonNullable<FormProps["classes"]> = {
  root: "rounded-xl border border-emerald-500 p-4",
  section: "border-emerald-300",
  grid: "gap-y-6",
  field: "rounded-lg"
}

const profileStructure: FormStructure[] = [
  {
    title: "Профиль",
    description: "Контактные данные пользователя",
    fields: [
      { typeComponent: "Input", name: "name", label: "Имя", placeholder: "Например, Анна", rules: { required: true } },
      {
        typeComponent: "Input",
        name: "email",
        label: "Электронная почта",
        placeholder: "name@example.com",
        rules: { required: true, email: true }
      }
    ]
  }
]

const contactStructure: FormStructure[] = [
  {
    title: "Обратная связь",
    description: "Смешанные поля, состояние согласия и отправка формы",
    fields: [
      { typeComponent: "Input", name: "email", label: "Электронная почта", rules: { required: true, email: true } },
      { typeComponent: "Textarea", name: "message", label: "Сообщение", rows: 3, rules: { required: true } },
      { typeComponent: "Switch", name: "consent", label: "Согласен на обработку данных", switchingType: "switch" }
    ]
  }
]

const base: FormProps = {
  name: "profile-form",
  structure: profileStructure,
  submitButton: "Сохранить",
  modeValidate: "onSubmit",
  autocomplete: "on"
}

const baseValues = { name: "", email: "" }
const sampleValues = [
  { name: "Анна Иванова", email: "anna@example.com" },
  { name: "", email: "не-почта" },
  { name: "Петр", email: "petr@example.com" }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: FormProps,
  values: Record<string, unknown> = baseValues,
  samples: Record<string, unknown>[] = sampleValues
): Scenario {
  return { id, title, description, keys, initial, values, samples }
}

function single(key: Key, description: string, initial: FormProps): Scenario {
  return example(key, key, description, [key], { ...base, ...initial })
}

const singles: Scenario[] = [
  single("structure", "Меняйте схему полей и наблюдайте, как Form перестраивает секции и контролы.", {
    structure: profileStructure
  }),
  single("formFields", "Редактируйте значения модели снаружи и сверяйте их с вводом и событием update:formFields.", {
    formFields: baseValues
  }),
  single("name", "Измените атрибут name корневого элемента form.", { name: "account-settings" }),
  single("mode", "Сравните визуальные режимы, передаваемые Form дочерним полям по умолчанию.", { mode: "filled" }),
  single("labelMode", "Переключайте расположение и поведение подписей у всех полей формы.", { labelMode: "static" }),
  single("modeValidate", "Сравните проверку при отправке, изменении и каждом вводе.", { modeValidate: "onSubmit" }),
  single("submitButton", "Измените подпись встроенной кнопки отправки. Пустая строка скрывает её.", {
    submitButton: "Отправить профиль"
  }),
  single("disabled", "Заблокируйте поля формы и проверьте, как отключённые значения участвуют в проверке.", {
    disabled: true
  }),
  single("autocomplete", "Сравните атрибут autocomplete у корневой формы и полей, которым он применим.", {
    autocomplete: "off"
  }),
  single("class", "Добавьте класс корневому элементу формы.", { class: "rounded-xl border border-emerald-500 p-4" }),
  single("classes", "Переопределите контейнер, секцию, сетку и колонку поля.", { classes: styles }),
  single(
    "action",
    "Проверьте native action как атрибут. Для безопасного SPA-теста nativeSubmit остаётся выключенным.",
    { action: "/preview-submit" }
  ),
  single("method", "Измените native method и проверьте атрибут на form.", { method: "post" }),
  single("enctype", "Укажите enctype для сценариев с файлами и проверьте атрибут формы.", {
    enctype: "multipart/form-data"
  }),
  single(
    "nativeSubmit",
    "Переключите opt-in native submission и изучите параметр. Не отправляйте форму с включённым значением.",
    { nativeSubmit: true }
  )
]

const combinations: Scenario[] = [
  example(
    "required",
    "Обязательное поле",
    "Отправьте пустые значения и проверьте сообщение для required, затем заполните поля и отправьте форму снова.",
    ["structure", "formFields", "modeValidate"],
    { ...base, modeValidate: "onSubmit" },
    { name: "", email: "" }
  ),
  example(
    "validate-on-submit",
    "Проверка при отправке",
    "Введите некорректную почту и отправьте форму. Ошибка появится после submit, событие отправки не сработает. Исправьте значение и отправьте повторно.",
    ["structure", "formFields", "modeValidate", "submitButton"],
    { ...base, modeValidate: "onSubmit", submitButton: "Проверить и сохранить" },
    { name: "Елена", email: "not-an-email" }
  ),
  example(
    "validate-on-input",
    "Проверка во время ввода",
    "Начните с некорректной почты и исправляйте её посимвольно. Сравните onInput и onChange, затем отправьте валидные данные.",
    ["modeValidate", "formFields", "labelMode"],
    { ...base, modeValidate: "onInput", labelMode: "offsetDynamic" },
    { name: "Иван", email: "bad" }
  ),
  example(
    "contact",
    "Форма обратной связи",
    "Сочетайте Input, Textarea и Switch в одной схеме. Измените модель, согласие и режим валидации, затем отправьте данные.",
    ["structure", "modeValidate", "formFields", "disabled"],
    { ...base, structure: contactStructure, modeValidate: "onChange" },
    { email: "", message: "", consent: false },
    [{ email: "anna@example.com", message: "Нужна консультация", consent: true }]
  ),
  example(
    "presentation",
    "Настроенная форма профиля",
    "Скомбинируйте режим компонентов, подписи, автозаполнение, стили формы и текст кнопки.",
    ["mode", "labelMode", "autocomplete", "classes", "submitButton"],
    { ...base, mode: "outlined", labelMode: "static", autocomplete: "off", classes: styles, submitButton: "Обновить" }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настраивайте все props, структуру и внешнюю модель. События и итоговые значения видны рядом с формой. Native submission отключён в целях безопасности.",
  Object.values(groups).flat(),
  { ...base },
  baseValues
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Сочетания и поведение", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseFormStructure(raw: string): FormStructure[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new TypeError("Ожидается массив секций формы.")
  for (const section of parsed) {
    if (!section || typeof section !== "object" || !Array.isArray(section.fields))
      throw new TypeError("У каждой секции должен быть массив fields.")
    for (const field of section.fields) {
      if (!field || typeof field !== "object" || typeof field.name !== "string" || !field.name)
        throw new TypeError("Каждому полю нужны name и typeComponent.")
      if (typeof field.typeComponent !== "string") throw new TypeError("Каждому полю нужны name и typeComponent.")
    }
  }
  return parsed as FormStructure[]
}

export function parseFormValues(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект значений.")
  return parsed as Record<string, unknown>
}
