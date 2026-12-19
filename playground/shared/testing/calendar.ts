import type { CalendarClassKey, CalendarProps, CalendarInputValue } from "fishtvue/calendar"

export type Key = keyof CalendarProps
export type Sample = { label: string; value: CalendarProps["modelValue"] }
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: CalendarProps
  samples: Sample[]
  searchTerms?: string[]
}

const pickerGroups = {
  "Дата и время": ["type", "locale", "timezone", "hourCycle", "precision", "format", "placeholder", "separator"],
  Ограничения: ["minDate", "maxDate", "disabledDates", "maxSelected"],
  "Вид календаря": [
    "view",
    "rows",
    "columns",
    "step",
    "weekNumbers",
    "isoWeekNumbers",
    "weekNumberPosition",
    "titlePosition",
    "trimWeeks",
    "bordered",
    "transparent",
    "expanded"
  ]
} satisfies Record<string, Key[]>

export const groups = {
  "Значение и календарь": ["modelValue", "selection", "closeOnSelect", "autoFocus", "fixWindowProps"],
  ...pickerGroups,
  "Подпись и вид": ["label", "labelMode", "mode", "help", "required"],
  Состояние: ["disabled", "loading", "clearable", "invalid", "messageInvalid"],
  "Размеры и стили": ["id", "width", "height", "offsetTop", "class", "classes"]
} satisfies Record<string, Key[]>

export const pickerChoices = {
  selection: ["single", "range", "multiple"],
  type: ["date", "datetime", "time"],
  view: ["month", "week", "day"],
  hourCycle: ["locale", "12", "24"],
  precision: ["hour", "minute", "second", "millisecond"],
  locale: ["en-US", "ru", "de", "fr"],
  timezone: ["UTC", "Europe/Moscow", "America/New_York", "Asia/Tokyo"],
  separator: ["arrow", "points", "none"],
  weekNumberPosition: ["left", "left-outside", "right", "right-outside"],
  titlePosition: ["center", "left", "right"]
} satisfies Partial<Record<Key, string[]>>

export const pickerSwitches: Key[] = [
  "weekNumbers",
  "isoWeekNumbers",
  "trimWeeks",
  "bordered",
  "transparent",
  "expanded"
]
export const styles = {
  control: "font-semibold",
  text: "text-emerald-700",
  picker: "shadow-xl",
  animation: ""
} satisfies CalendarProps["classes"]
export const windowBelow = {
  position: "bottom-left",
  strategy: "fixed",
  marginPx: 5
} satisfies CalendarProps["fixWindowProps"]
const first = new Date("2026-12-12T12:00:00Z")
const last = new Date("2026-12-16T12:00:00Z")
const rangeValue = { start: first, end: last }
const singleSamples: Sample[] = [
  { label: "12 декабря", value: first },
  { label: "16 декабря", value: last },
  { label: "null", value: null },
  { label: "undefined", value: undefined }
]
const rangeSamples: Sample[] = [
  { label: "12–16 декабря", value: rangeValue },
  { label: "Один день", value: { start: first, end: first } },
  { label: "null", value: null }
]
const base = { label: "Дата", format: "DD.MM.YYYY", timezone: "UTC" }
const chosen = { ...base, modelValue: first }
const range = { ...base, label: "Период", selection: "range", modelValue: rangeValue } satisfies CalendarProps
const multiple = { ...base, selection: "multiple", modelValue: [first, last], maxSelected: 3 } satisfies CalendarProps
const limits = {
  minDate: "2026-12-10",
  maxDate: "2026-12-20",
  disabledDates: ["2026-12-14"]
} satisfies CalendarProps
const time = {
  type: "datetime",
  hourCycle: "24",
  format: "DD.MM.YYYY HH:mm",
  timezone: "UTC",
  locale: "ru"
} satisfies CalendarProps

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: CalendarProps,
  samples = initial.selection === "range" ? rangeSamples : singleSamples
): Scenario {
  return { id, title, description, keys, initial, samples, searchTerms: keys }
}
function single(key: Key, description: string, initial: CalendarProps = base, samples?: Sample[]) {
  return example(key, key, description, [key], initial, samples)
}

const pickerExamples: Partial<Record<Key, CalendarProps>> = {
  hourCycle: { ...chosen, ...time },
  precision: { ...chosen, ...time, precision: "second", format: "DD.MM.YYYY HH:mm:ss" },
  timezone: { ...chosen, ...time },
  placeholder: { ...base, placeholder: "ДД.ММ.ГГГГ" },
  separator: range,
  minDate: { ...chosen, minDate: limits.minDate },
  maxDate: { ...chosen, maxDate: limits.maxDate },
  disabledDates: { ...chosen, disabledDates: limits.disabledDates },
  maxSelected: multiple,
  step: { ...chosen, step: 2 },
  weekNumberPosition: { ...chosen, weekNumbers: true },
  titlePosition: { ...chosen, titlePosition: "left" }
}

const singles = [
  single("modelValue", "Выберите дату или задайте её извне. Сравните значение модели с подписью в поле.", chosen, [
    ...singleSamples,
    { label: "Строка", value: "16.12.2026" },
    { label: "Timestamp", value: first.getTime() }
  ]),
  single(
    "selection",
    "Переключите диапазон и выберите две даты. Сравните одиночную дату и объект с началом и концом.",
    range,
    [...rangeSamples, { label: "Одна дата", value: first }, { label: "Две даты", value: [first, last] }]
  ),
  single(
    "closeOnSelect",
    "Меняйте дату при включённом и выключенном закрытии. Проверьте состояние окна после выбора.",
    { ...chosen, closeOnSelect: true }
  ),
  single("autoFocus", "Включите autoFocus и нажмите «Пересоздать». При создании Calendar открывает окно.", {
    ...chosen,
    autoFocus: false
  }),
  ...Object.values(pickerGroups)
    .flat()
    .map((key) =>
      single(key, "Измените «" + key + "» и сравните поле и открытую панель.", pickerExamples[key] ?? chosen)
    ),
  single("fixWindowProps", "Проверьте положение окна и зазор до поля при прокрутке.", {
    ...chosen,
    fixWindowProps: windowBelow
  }),
  single("label", "Измените подпись у пустого и заполненного поля.", chosen),
  single("labelMode", "Сравните положение подписи при открытом календаре и после выбора.", {
    ...base,
    labelMode: "offsetDynamic"
  }),
  single("mode", "Переключите режим оформления и откройте окно.", { ...chosen, mode: "outlined" }),
  single("help", "Наведите указатель на значок справки и проверьте текст.", { ...base, help: "Выберите дату встречи" }),
  single("required", "Включите отметку обязательного поля и очистите дату.", { ...base, required: true }),
  single("disabled", "Попробуйте открыть заблокированный календарь и изменить дату извне.", {
    ...chosen,
    disabled: true
  }),
  single("loading", "Включите индикатор загрузки и попробуйте открыть календарь.", { ...chosen, loading: false }),
  single("clearable", "Очистите заполненное поле крестиком и затем выберите дату снова.", {
    ...chosen,
    clearable: true
  }),
  single("invalid", "Включите ошибку и проверьте оформление в фокусе и без него.", { ...chosen, invalid: true }),
  single("messageInvalid", "Замените короткое сообщение об ошибке длинным и проверьте перенос.", {
    ...base,
    invalid: true,
    messageInvalid: "Выберите дату"
  }),
  single("id", "Задайте id и проверьте связь поля с подписью.", { ...chosen, id: "calendar-date" }),
  single("width", "Измените ширину в px или процентах. Сравните поле и открытое окно.", { ...chosen, width: "80%" }),
  single("height", "Задайте высоту поля и проверьте положение даты.", { ...chosen, height: "56px" }),
  single("offsetTop", "Задайте отступ для подписи поля и сравните положение текста.", {
    ...chosen,
    offsetTop: 80
  }),
  single("class", "Измените классы корня. Проверьте оформление поля и выпадающего окна.", {
    ...chosen,
    class: "shadow-lg"
  }),
  single("classes", "Задайте классы текста, триггера и окна. Пустая строка в animation отключает переходы.", {
    ...chosen,
    classes: styles
  })
]

const combinations = [
  example(
    "range-format",
    "Диапазон и формат",
    "Измените формат и разделитель. Выберите новый период и сравните подпись с объектом v-model.",
    ["selection", "format", "separator", "locale", "clearable"],
    { ...range, clearable: true }
  ),
  example(
    "bounds",
    "Допустимые даты",
    "Проверьте дни до 10 и после 20 декабря, а также отключённое 14 декабря. Измените ограничения и повторите.",
    ["minDate", "maxDate", "disabledDates", "closeOnSelect"],
    { ...chosen, ...limits, closeOnSelect: false }
  ),
  example(
    "time-format",
    "Формат времени и часовой пояс",
    "Переключите 12- и 24-часовой формат, смените пояс и сравните видимое время с моделью.",
    ["type", "hourCycle", "timezone", "locale", "format", "closeOnSelect"],
    { ...chosen, ...time, closeOnSelect: false }
  ),
  example(
    "field-states",
    "Ошибка, блокировка и загрузка",
    "Включите блокировку при активной ошибке. По очереди проверьте загрузку и очистку.",
    ["invalid", "messageInvalid", "disabled", "loading", "clearable"],
    { ...chosen, invalid: true, messageInvalid: "Дата недоступна", clearable: true }
  ),
  example(
    "layout",
    "Подпись и оформление",
    "Сравните поле с датой и без неё. Откройте окно, чтобы увидеть placeholder.",
    ["label", "labelMode", "mode", "placeholder", "format"],
    { ...base, mode: "filled", placeholder: "ДД.ММ.ГГГГ" }
  ),
  example(
    "placement",
    "Размер и положение окна",
    "Измените размеры поля и положение окна. Попробуйте открыть его рядом с краем экрана.",
    ["width", "height", "fixWindowProps"],
    { ...chosen, width: "75%", height: "48px", fixWindowProps: windowBelow }
  )
]

const useCases = [
  example(
    "multiple",
    "Несколько дат",
    "Выбирайте и снимайте даты. Проверьте предел maxSelected и очистку списка.",
    ["selection", "maxSelected", "clearable"],
    { ...multiple, clearable: true },
    [
      { label: "Две даты", value: [first, last] },
      { label: "Очистить", value: [] }
    ]
  ),
  example(
    "booking",
    "Бронирование",
    "Выберите заезд и выезд. Попробуйте период с недоступной датой и смените число видимых месяцев.",
    ["selection", "minDate", "maxDate", "disabledDates", "columns", "clearable", "closeOnSelect"],
    { ...range, label: "Даты поездки", clearable: true, ...limits, columns: 2 }
  ),
  example(
    "appointment",
    "Запись на встречу",
    "Выберите дату и время. Измените часы и минуты при открытом календаре.",
    ["type", "hourCycle", "timezone", "format", "closeOnSelect", "clearable"],
    { ...chosen, label: "Время встречи", ...time, closeOnSelect: false, clearable: true }
  ),
  example(
    "only-time",
    "Только время",
    "Установите часы и минуты. Сравните короткий текст в поле с полной датой в модели.",
    ["format", "hourCycle", "timezone", "clearable"],
    {
      ...chosen,
      label: "Время",
      type: "time",
      format: "HH:mm",
      hourCycle: "24",
      closeOnSelect: false,
      clearable: true
    }
  ),
  example(
    "keyboard",
    "Управление с клавиатуры",
    "Перейдите на поле клавишей Tab, откройте окно клавишей Enter и закройте Escape. Проверьте доступность при disabled.",
    ["disabled", "autoFocus", "closeOnSelect"],
    chosen
  ),
  example(
    "footer",
    "Подтверждение и очистка",
    "Выберите дату при открытом окне и нажмите «Готово». Кнопки в footer также задают сегодняшнюю дату и очищают поле.",
    ["closeOnSelect", "clearable", "format", "locale"],
    { ...chosen, closeOnSelect: false, clearable: true }
  ),
  example(
    "localized",
    "Локаль и несколько месяцев",
    "Сравните названия месяцев, номера недель и расположение заголовка. При необходимости нажмите «Пересоздать».",
    ["locale", "rows", "columns", "weekNumbers", "weekNumberPosition", "titlePosition", "selection"],
    { ...chosen, locale: "ru", columns: 2, weekNumbers: true, weekNumberPosition: "left" }
  )
]

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Комбинации", items: combinations },
  { title: "Сценарии", items: useCases },
  {
    title: "Свободная проверка",
    items: [
      example(
        "custom",
        "Своя комбинация",
        "Задайте модель, формат, ограничения и оформление. Крестик рядом с настройкой убирает prop.",
        Object.values(groups).flat(),
        chosen,
        [
          ...singleSamples,
          ...rangeSamples.filter((sample) => sample.value !== null),
          { label: "Две даты", value: [first, last] }
        ]
      )
    ]
  }
]

const classKeys: (CalendarClassKey | "root")[] = [
  "root",
  "base",
  "label",
  "help",
  "message",
  "before",
  "after",
  "animation",
  "control",
  "picker",
  "counter",
  "separator",
  "text"
]
export function parseCalendarClasses(raw: string): CalendarProps["classes"] {
  const value = JSON.parse(raw)
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([key, classes]) => classKeys.includes(key as CalendarClassKey) && typeof classes === "string"
    )
  )
    return value
  throw new Error("Укажите объект со строками классов для ключей Calendar.")
}

function isDateValue(value: unknown): value is string | number {
  return (
    (typeof value === "string" && value.trim().length > 0) ||
    (typeof value === "number" && Number.isFinite(new Date(value).getTime()))
  )
}
export function parseCalendarModel(raw: string, selection?: CalendarProps["selection"]): CalendarInputValue {
  const value = JSON.parse(raw)
  if (selection === "multiple") {
    if (value === null || (Array.isArray(value) && value.every(isDateValue))) return value
    throw new Error("Введите массив дат или null.")
  }
  if (value === null || isDateValue(value)) return value
  if (
    value &&
    typeof value === "object" &&
    Object.keys(value).length === 2 &&
    isDateValue(value.start) &&
    isDateValue(value.end)
  )
    return { start: value.start, end: value.end }
  throw new Error("Введите строку, timestamp, null или объект с датами start и end.")
}

export function parseDisabledDates(raw: string): string[] {
  const value: unknown = JSON.parse(raw)
  if (
    Array.isArray(value) &&
    value.every(
      (date) =>
        typeof date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(Date.parse(date)) &&
        new Date(date).toISOString().slice(0, 10) === date
    )
  )
    return value
  throw new Error("Введите массив существующих дат в формате YYYY-MM-DD.")
}

export function formatDateModel(value: CalendarProps["modelValue"]) {
  const isRange = value !== null && typeof value === "object" && "start" in value && "end" in value
  return {
    text: JSON.stringify(value) ?? "undefined",
    type: Array.isArray(value)
      ? "Массив дат"
      : value instanceof Date
        ? "Date"
        : isRange
          ? "{ start, end }"
          : value === null
            ? "null"
            : typeof value
  }
}
