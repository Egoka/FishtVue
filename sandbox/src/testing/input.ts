import type { InputProps, PhoneFormat, InputClassKey } from "fishtvue/input"

export type Value = InputProps["modelValue"]
export type Key = keyof InputProps

export const groups = {
  "Значение и тип": ["modelValue", "type", "autocomplete", "autoFocus", "id"],
  "Подпись и вид": ["label", "placeholder", "labelMode", "mode", "help", "required"],
  Состояние: ["disabled", "loading", "clearable", "invalid", "messageInvalid"],
  Маски: ["maskInput", "lengthInteger", "lengthDecimal", "phoneFormats"],
  "Размеры и стили": ["width", "height", "offsetTop", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  type: ["text", "number", "email", "password", "tel", "url", "search"],
  mode: ["outlined", "filled", "underlined"],
  labelMode: ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"],
  maskInput: ["phone", "number", "price"]
} satisfies { [K in "type" | "mode" | "labelMode" | "maskInput"]: InputProps[K][] }

export const formats: PhoneFormat[] = [{ codeCountry: 44, codeCity: [20], mask: [4, 4] }]
export const styles = {
  control: "font-bold text-emerald-600",
  base: "rounded-2xl",
  animation: ""
} satisfies InputProps["classes"]
export const booleans: Key[] = ["disabled", "loading", "invalid", "required", "clearable", "autoFocus"]
export const numbers: Key[] = ["lengthInteger", "lengthDecimal", "offsetTop"]

const money: Value[] = [0, "0.01", "1234.56", "123456789.999", "99,50"]
const phones = ["+79991234567", "+12025550123", "+442079460123", "+79"]
const text = ["", "   ", "Привет 🌿", "<b>&</b>", "Очень длинная строка ".repeat(12)]
const boundaries = [null, undefined, "", 0, "0", "   "]
const email = ["user@example.org", "user@", ""]
const field = { label: "Имя", modelValue: "Мария" }
const price = { maskInput: "price", lengthInteger: 6, lengthDecimal: 2, modelValue: "1234.56" }
const phone = { type: "tel", maskInput: "phone", label: "Телефон" } satisfies InputProps

export interface Scenario {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: InputProps
  samples: Value[]
}

function single(key: Key, description: string, initial: InputProps, samples: Value[] = text): Scenario {
  return { id: key, title: key, description, initial, keys: [key], samples }
}

const singles: Scenario[] = [
  single(
    "modelValue",
    "Введите текст в поле или задайте значение снаружи. Сравните тип и содержимое модели.",
    field,
    boundaries
  ),
  single(
    "type",
    "Смените тип поля. Проверьте ввод букв в number и показ пароля в password.",
    { type: "text", label: "Значение" },
    ["123", "user@example.org", "abc"]
  ),
  single("placeholder", "Измените подсказку и начните ввод. Очистите поле, чтобы вернуть подсказку.", {
    placeholder: "Напишите имя"
  }),
  single("label", "Измените подпись, затем нажмите на неё, чтобы поставить курсор в поле.", { label: "Имя" }),
  single("mode", "Сравните фон, рамку и линию в каждом режиме в фокусе и без него.", { ...field, mode: "outlined" }),
  single("labelMode", "Проверьте положение подписи при фокусе, вводе и очистке.", {
    label: "Город",
    labelMode: "offsetDynamic"
  }),
  single("help", "Задайте текст справки и наведите указатель на значок подсказки.", {
    label: "Псевдоним",
    help: "Это имя увидят другие участники."
  }),
  single("required", "Включите отметку обязательного поля. Проверка значения выполняется отдельно.", {
    label: "Фамилия",
    required: true
  }),
  single("disabled", "Попробуйте изменить значение с клавиатуры и с помощью кнопок примеров.", {
    ...field,
    disabled: true
  }),
  single("loading", "Включите индикатор загрузки и проверьте, можно ли продолжить ввод.", { ...field, loading: true }),
  single(
    "clearable",
    "Очистите заполненное поле крестиком, затем введите текст снова.",
    { ...field, clearable: true },
    boundaries
  ),
  single(
    "invalid",
    "Включите ошибку и проверьте цвет рамки при фокусе. Здесь ошибкой управляет только переключатель.",
    { ...field, invalid: true }
  ),
  single("messageInvalid", "Измените текст ошибки. Проверьте перенос длинного сообщения.", {
    ...field,
    invalid: true,
    messageInvalid: "Имя уже занято"
  }),
  single("autoFocus", "Включите autoFocus и нажмите «Пересоздать». Фокус устанавливается только при создании.", {
    label: "Проверка фокуса",
    autoFocus: false
  }),
  single(
    "autocomplete",
    "Измените токен автозаполнения или уберите его для автоматического выбора по типу.",
    { type: "email", autocomplete: "email", label: "Почта" },
    email
  ),
  single(
    "maskInput",
    "Выберите маску и введите новое значение. Уже введённый текст можно переформатировать через «Пересоздать».",
    { maskInput: "price", lengthDecimal: 2 },
    ["+79991234567", "1234.56", "123abc"]
  ),
  single("lengthInteger", "Задайте лимит целой части и введите число длиннее него.", { ...price }, money),
  single("lengthDecimal", "Проверьте округление или отсечение дроби при разных ограничениях.", { ...price }, money),
  single(
    "phoneFormats",
    "Проверьте британский формат +44. Уберите prop для проверки стандартных форматов.",
    { ...phone, phoneFormats: formats },
    phones
  ),
  single("width", "Измените ширину в px или процентах. Проверьте длинный текст.", { ...field, width: "80%" }),
  single("height", "Задайте высоту в px и проверьте положение подписи.", { ...field, height: "56px" }),
  single("id", "Измените id, затем проверьте связь подписи с полем по клику.", { ...field, id: "demo-name" }),
  single("class", "Задайте классы корневого элемента. Используйте классы, доступные в текущей сборке.", {
    ...field,
    class: "shadow-lg"
  }),
  single("classes", "Задайте классы отдельных элементов. Пустая строка в animation отключает переходы.", {
    ...field,
    classes: styles
  }),
  single(
    "offsetTop",
    "Проверьте отступ при прокрутке. Сейчас Input принимает этот prop, но не передаёт его в InputLayout.",
    { ...field, offsetTop: 80 }
  )
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: InputProps,
  samples: Value[] = text
): Scenario {
  return { id, title, description, keys, initial, samples }
}

const combined = [
  example(
    "caption",
    "Подпись и подсказка",
    "Смените оформление. Проверьте, когда видна подсказка у пустого поля.",
    ["label", "labelMode", "placeholder", "mode"],
    { label: "Город", placeholder: "Москва", mode: "outlined", labelMode: "offsetDynamic" }
  ),
  example(
    "mandatory",
    "Обязательное поле",
    "Скройте подпись и посмотрите, как изменятся отметка и справка.",
    ["required", "label", "help"],
    { label: "Паспорт", required: true, help: "Введите серию и номер" }
  ),
  example(
    "error",
    "Ошибка и блокировка",
    "Включите disabled при активной ошибке, затем разблокируйте поле.",
    ["invalid", "messageInvalid", "disabled"],
    { ...field, invalid: true, messageInvalid: "Имя занято" }
  ),
  example(
    "clear",
    "Очистка и состояния",
    "Проверьте доступность очистки при загрузке и блокировке.",
    ["clearable", "disabled", "loading", "modelValue"],
    { ...field, clearable: true },
    boundaries
  ),
  example(
    "autofill",
    "Тип и автозаполнение",
    "Сравните автоматический autocomplete с явно заданным токеном.",
    ["type", "autocomplete"],
    { type: "email", label: "Логин" },
    email
  ),
  example(
    "digits",
    "Числовые ограничения",
    "Сравните форматирование заданного значения и ручного ввода.",
    ["maskInput", "lengthInteger", "lengthDecimal"],
    price,
    money
  ),
  example(
    "formats",
    "Телефонные форматы",
    "Сравните стандартные форматы с собственным списком кодов стран.",
    ["maskInput", "phoneFormats", "type"],
    phone,
    phones
  ),
  example(
    "dimensions",
    "Размеры и оформление",
    "Проверьте положение текста и рамки в узком поле.",
    ["width", "height", "mode", "classes"],
    { ...field, width: "70%", height: "48px", mode: "filled", classes: styles }
  )
]
const useCases = [
  example(
    "register",
    "Регистрация",
    "Введите адрес без домена и покиньте поле. Родитель проверит почту при потере фокуса и снимет ошибку при новом вводе.",
    ["label", "required", "messageInvalid", "clearable", "autocomplete"],
    {
      type: "email",
      label: "Электронная почта",
      required: true,
      clearable: true,
      messageInvalid: "Проверьте адрес почты"
    },
    email
  ),
  example(
    "password",
    "Пароль",
    "Введите тестовый пароль, переключите видимость и очистите поле. Не используйте настоящие пароли.",
    ["type", "autocomplete", "clearable", "disabled"],
    { type: "password", label: "Пароль", autocomplete: "new-password", clearable: true },
    ["Demo-123!", "пароль🔑", ""]
  ),
  example(
    "telephone",
    "Номер телефона",
    "Вставьте номер целиком, затем удалите несколько цифр и допишите их вручную.",
    ["type", "maskInput", "phoneFormats", "clearable", "placeholder"],
    { ...phone, clearable: true, placeholder: "+7" },
    phones
  ),
  example(
    "cost",
    "Стоимость",
    "Проверьте ноль, дробную часть и переполнение при вводе суммы.",
    ["maskInput", "lengthInteger", "lengthDecimal", "clearable", "required"],
    { ...price, label: "Сумма", clearable: true, required: true },
    money
  ),
  example(
    "search",
    "Поиск",
    "Введите запрос, включите загрузку и попробуйте очистить или заблокировать поиск.",
    ["loading", "disabled", "clearable", "placeholder"],
    { type: "search", placeholder: "Найти товар", clearable: true, modelValue: "Наушники" }
  ),
  example(
    "edit",
    "Редактирование данных",
    "Замените значение программно и продолжите ввод с клавиатуры. Сравните типы.",
    ["modelValue", "type", "disabled", "clearable"],
    { type: "text", label: "Номер заказа", modelValue: 42, clearable: true },
    [...boundaries, 42, "00042"]
  ),
  example(
    "slots",
    "Кастомизация",
    "Настройте текст до и после поля, оформление и анимацию.",
    ["class", "classes", "mode", "label", "clearable"],
    { ...field, label: "Доставка", modelValue: "250", classes: styles, clearable: true }
  )
]
export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Комбинации", items: combined },
  { title: "Сценарии", items: useCases },
  {
    title: "Свободная проверка",
    items: [
      example(
        "custom",
        "Своя комбинация",
        "Раскройте группы и задайте нужные props. Крестик рядом с настройкой убирает prop.",
        Object.values(groups).flat(),
        {},
        [...boundaries, ...text.slice(2)]
      )
    ]
  }
]
export const scenarios = chapters.flatMap((c) => c.items)

export function matches(s: Scenario, query: string) {
  return [s.title, ...s.keys].join(" ").toLowerCase().includes(query.trim().toLowerCase())
}
export function formatValue(value: Value) {
  return value === undefined ? "undefined" : JSON.stringify(value)
}

const classKeys: (InputClassKey | "root")[] = [
  "root",
  "base",
  "label",
  "help",
  "message",
  "before",
  "after",
  "animation",
  "control",
  "passwordToggle"
]

export function parseObjectProp(key: "classes" | "phoneFormats", raw: string) {
  const value = JSON.parse(raw)
  if (key === "classes") {
    if (
      !value ||
      Array.isArray(value) ||
      typeof value !== "object" ||
      Object.entries(value).some(([k, v]) => !classKeys.includes(k as InputClassKey) || typeof v !== "string")
    )
      throw new Error("Укажите объект со строками классов для ключей Input.")
  } else {
    const integers = (list: unknown, max: number) =>
      Array.isArray(list) && list.every((n) => Number.isInteger(n) && n > 0 && n <= max)
    if (
      !Array.isArray(value) ||
      value.some(
        (f) =>
          !f ||
          !integers([f.codeCountry], 999) ||
          !integers(f.codeCity, 99999) ||
          !integers(f.mask, 20) ||
          !f.mask.length
      )
    )
      throw new Error("Нужен массив форматов с кодом страны, списком кодов городов и длинами групп цифр.")
  }
  return value
}
