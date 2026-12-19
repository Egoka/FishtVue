import type { CalendarClassKey, CalendarProps, DatePickerModel, DatePickerProps } from "fishtvue/calendar"

export type Key = keyof CalendarProps
export type PickerKey = keyof DatePickerProps
export type Sample = { label: string; value: CalendarProps["modelValue"] }
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: CalendarProps
  samples: Sample[]
  pickerKeys?: PickerKey[]
  searchTerms?: string[]
}

export const groups = {
  "Значение и календарь": ["modelValue", "range", "closeOnSelect", "autoFocus", "datePickerProps", "fixWindowProps"],
  "Подпись и вид": ["label", "labelMode", "mode", "help", "required"],
  Состояние: ["disabled", "loading", "clearable", "invalid", "messageInvalid"],
  "Размеры и стили": ["id", "width", "height", "offsetTop", "class", "classes"]
} satisfies Record<string, Key[]>

export const pickerGroups = {
  "Дата и время": ["mode", "locale", "timezone", "is24hr", "isRequired", "mask", "placeholder", "separator"],
  Ограничения: ["minDate", "maxDate", "disabledDates"],
  "Вид календаря": [
    "rows",
    "columns",
    "step",
    "showWeeknumbers",
    "titlePosition",
    "trimWeeks",
    "borderless",
    "transparent",
    "expanded"
  ]
} satisfies Record<string, PickerKey[]>

export const pickerChoices = {
  mode: ["date", "dateTime", "time"],
  locale: ["en-US", "ru", "de", "fr"],
  timezone: ["UTC", "Europe/Moscow", "America/New_York", "Asia/Tokyo"],
  separator: ["arrow", "points", "none"],
  showWeeknumbers: ["left", "left-outside", "right", "right-outside"],
  titlePosition: ["center", "left", "right"]
} satisfies Partial<Record<PickerKey, string[]>>

export const pickerSwitches: PickerKey[] = [
  "is24hr",
  "isRequired",
  "trimWeeks",
  "borderless",
  "transparent",
  "expanded"
]
export const pickerDefaults: Partial<Record<PickerKey, boolean>> = {
  trimWeeks: true,
  borderless: true,
  transparent: true,
  expanded: true
}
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
const first = new Date(2026, 11, 12, 12)
const last = new Date(2026, 11, 16, 12)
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
const format = { mask: "DD.MM.YYYY" } satisfies Partial<DatePickerProps>
const base = { label: "Дата", datePickerProps: format }
const chosen = { ...base, modelValue: first }
const range = { ...base, label: "Период", range: true, modelValue: rangeValue }
const limits = {
  ...format,
  minDate: "2026-12-10",
  maxDate: "2026-12-20",
  disabledDates: ["2026-12-14"]
} satisfies Partial<DatePickerProps>
const time = {
  mode: "dateTime",
  is24hr: true,
  mask: "DD.MM.YYYY HH:mm",
  timezone: "UTC",
  locale: "ru"
} satisfies Partial<DatePickerProps>

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: CalendarProps,
  pickerKeys?: PickerKey[],
  samples = initial.range ? rangeSamples : singleSamples
): Scenario {
  const searchTerms = keys.includes("datePickerProps") ? (pickerKeys ?? Object.values(pickerGroups).flat()) : []
  return { id, title, description, keys, initial, samples, pickerKeys, searchTerms }
}
function single(
  key: Key,
  description: string,
  initial: CalendarProps = base,
  pickerKeys?: PickerKey[],
  samples?: Sample[]
) {
  return example(key, key, description, [key], initial, pickerKeys, samples)
}

const singles = [
  single(
    "modelValue",
    "Выберите дату или задайте её извне. Сравните значение модели с подписью в поле.",
    chosen,
    undefined,
    [...singleSamples, { label: "Строка", value: "16.12.2026" }, { label: "Timestamp", value: first.getTime() }]
  ),
  single(
    "range",
    "Переключите диапазон и выберите две даты. Сравните одиночную дату и объект с началом и концом.",
    range,
    undefined,
    [...rangeSamples, { label: "Одна дата", value: first }]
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
  single("datePickerProps", "Настройте способ ввода, формат, язык и ограничения календаря.", chosen),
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
  single("offsetTop", "Это унаследованный prop. Calendar принимает его в типах, но не передаёт в InputLayout.", {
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
    ["range", "datePickerProps", "clearable"],
    { ...range, clearable: true },
    ["mask", "separator", "locale"]
  ),
  example(
    "bounds",
    "Допустимые даты",
    "Проверьте дни до 10 и после 20 декабря, а также отключённое 14 декабря. Измените ограничения и повторите.",
    ["datePickerProps", "closeOnSelect"],
    { ...chosen, datePickerProps: limits, closeOnSelect: false },
    ["minDate", "maxDate", "disabledDates"]
  ),
  example(
    "time-format",
    "Формат времени и часовой пояс",
    "Переключите 12- и 24-часовой формат, смените пояс и сравните видимое время с моделью.",
    ["datePickerProps", "closeOnSelect"],
    { ...chosen, datePickerProps: time, closeOnSelect: false },
    ["mode", "is24hr", "timezone", "locale", "mask"]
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
    ["label", "labelMode", "mode", "datePickerProps"],
    { ...base, mode: "filled", datePickerProps: { ...format, placeholder: "ДД.ММ.ГГГГ" } },
    ["placeholder", "mask"]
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
    "booking",
    "Бронирование",
    "Выберите заезд и выезд. Попробуйте период с недоступной датой и смените число видимых месяцев.",
    ["range", "datePickerProps", "clearable", "closeOnSelect"],
    { ...range, label: "Даты поездки", clearable: true, datePickerProps: { ...limits, columns: 2 } },
    ["minDate", "maxDate", "disabledDates", "columns"]
  ),
  example(
    "appointment",
    "Запись на встречу",
    "Выберите дату и время. Измените часы и минуты при открытом календаре.",
    ["datePickerProps", "closeOnSelect", "clearable"],
    { ...chosen, label: "Время встречи", datePickerProps: time, closeOnSelect: false, clearable: true },
    ["mode", "is24hr", "timezone", "mask"]
  ),
  example(
    "only-time",
    "Только время",
    "Установите часы и минуты. Сравните короткий текст в поле с полной датой в модели.",
    ["datePickerProps", "clearable"],
    {
      ...chosen,
      label: "Время",
      datePickerProps: { mode: "time", mask: "HH:mm", is24hr: true },
      closeOnSelect: false,
      clearable: true
    },
    ["mask", "is24hr", "timezone"]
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
    ["closeOnSelect", "clearable", "datePickerProps"],
    { ...chosen, closeOnSelect: false, clearable: true },
    ["mask", "locale"]
  ),
  example(
    "localized",
    "Локаль и несколько месяцев",
    "Сравните названия месяцев, номера недель и расположение заголовка. При необходимости нажмите «Пересоздать».",
    ["datePickerProps", "range"],
    { ...chosen, datePickerProps: { ...format, locale: "ru", columns: 2, showWeeknumbers: "left" } },
    ["locale", "rows", "columns", "showWeeknumbers", "titlePosition"]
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
        undefined,
        [...singleSamples, ...rangeSamples.filter((sample) => sample.value !== null)]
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
export function parseCalendarModel(raw: string): DatePickerModel {
  const value = JSON.parse(raw)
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
    type: value instanceof Date ? "Date" : isRange ? "{ start, end }" : value === null ? "null" : typeof value
  }
}
