import type { SelectProps, SelectClassKey } from "fishtvue/select"

export type Key = keyof SelectProps
export type Value = string | number | null | undefined | (string | number | null)[]
export interface Scenario {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: SelectProps
  samples: Value[]
}

export const groups = {
  "Данные и выбор": ["modelValue", "options", "keySelect", "valueSelect", "multiple"],
  "Поиск и список": ["searchable", "emptyText", "maxVisible", "badgeCloseButton", "fixWindowProps"],
  "Подпись и вид": ["label", "labelMode", "mode", "help", "required"],
  Состояние: ["disabled", "loading", "clearable", "invalid", "messageInvalid", "autoFocus"],
  "Размеры и стили": ["id", "width", "height", "offsetTop", "class", "classes"]
} satisfies Record<string, Key[]>

export const cities = [
  { id: 1, value: "Москва", code: "MOW", region: "Центр" },
  { id: 2, value: "Сочи", code: "AER", region: "Юг" },
  { id: 3, value: "Казань", code: "KZN", region: "Поволжье" },
  { id: 4, value: "Мурманск", code: "MMK", region: "Север" },
  { id: 5, value: "Самара", code: "KUF", region: "Поволжье" }
]
export const strings = ["Яблоко", "Апельсин", "Вишня", "Груша", "Слива"]
export const styles = {
  control: "font-semibold",
  list: "shadow-xl",
  option: "italic",
  mark: "bg-amber-200 text-black"
} satisfies SelectProps["classes"]
export const popup = { strategy: "fixed", position: "bottom-left", marginPx: 5 } satisfies SelectProps["fixWindowProps"]
export function makeOptions(count: number) {
  return Array.from({ length: count }, (_, i) => ({ id: i + 1, value: "Станция " + String(i + 1).padStart(4, "0") }))
}

const base = { label: "Город", options: cities }
const chosen = { ...base, modelValue: 2 }
const many = { ...base, modelValue: [1, 2, 3, 4], multiple: true, badgeCloseButton: true }
const keys: Value[] = [1, 2, 5, 999, null, undefined]
const sets: Value[] = [[1], [1, 3], [1, 2, 3, 4, 5], [], null]
const errors = { ...chosen, invalid: true, messageInvalid: "Выберите другой город" }
const codes = { ...base, keySelect: "code", valueSelect: "value", modelValue: "AER" }

function single(
  key: Key,
  description: string,
  initial: SelectProps = base,
  samples: Value[] = initial.multiple ? sets : keys
): Scenario {
  return { id: key, title: key, description, keys: [key], initial, samples }
}
const singles = [
  single(
    "modelValue",
    "Выберите город или задайте ключ через JSON. Сравните число 2, строку «2» и отсутствующий ключ.",
    chosen,
    [2, "2", 0, 999, null, undefined]
  ),
  single(
    "options",
    "Замените список готовым набором или вставьте JSON. Посмотрите, что произойдёт с текущим выбором.",
    base
  ),
  single(
    "keySelect",
    "Смените id на code и выберите город заново. В модель попадёт код аэропорта.",
    { ...base, keySelect: "id" },
    [1, "MOW", "AER", null]
  ),
  single("valueSelect", "Переключите подпись с value на code или region. Проверьте поиск по новой подписи.", {
    ...chosen,
    valueSelect: "value"
  }),
  single(
    "multiple",
    "Включите множественный выбор и отметьте несколько строк. Проверьте снятие последней отметки.",
    { ...base, multiple: false },
    [1, [1, 3], [], null]
  ),
  single("searchable", "Найдите город по части названия. Отключите поиск и проверьте переход по первой букве.", {
    ...base,
    searchable: true
  }),
  single("maxVisible", "Сравните число видимых меток и длину модели. Попробуйте 0, 1 и 3.", { ...many, maxVisible: 2 }),
  single("badgeCloseButton", "Удалите один из выбранных городов крестиком на метке, затем скройте крестики.", many),
  single(
    "emptyText",
    "Откройте список без вариантов. Замените сообщение и откройте его снова.",
    { label: "Город", options: [], emptyText: "Нет доступных городов" },
    [null, undefined]
  ),
  single("fixWindowProps", "Проверьте положение списка и отступ от поля. Измените position, strategy или marginPx.", {
    ...base,
    fixWindowProps: popup
  }),
  single("autoFocus", "Включите autoFocus и нажмите «Пересоздать». При создании Select открывает список.", {
    ...base,
    autoFocus: false
  }),
  single("label", "Измените подпись у пустого и заполненного поля.", base),
  single("labelMode", "Сравните положение подписи до выбора и после него.", { ...base, labelMode: "offsetDynamic" }),
  single("mode", "Сравните режимы оформления при открытом и закрытом списке.", { ...chosen, mode: "outlined" }),
  single("help", "Измените текст справки и наведите указатель на значок.", {
    ...base,
    help: "Укажите город получения"
  }),
  single("required", "Проверьте отметку обязательного выбора у подписи.", { ...base, required: true }),
  single("disabled", "Попробуйте открыть заблокированный список и изменить модель извне.", {
    ...chosen,
    disabled: true
  }),
  single("loading", "Включите индикатор загрузки и проверьте доступность вариантов.", { ...base, loading: false }),
  single("clearable", "Сбросьте выбор крестиком. Сравните значение модели до и после очистки.", {
    ...chosen,
    clearable: true
  }),
  single("invalid", "Сравните рамку открытого и закрытого поля. Ошибка управляется переключателем.", {
    ...chosen,
    invalid: true
  }),
  single("messageInvalid", "Проверьте перенос длинного сообщения об ошибке.", errors),
  single("id", "Измените идентификатор и проверьте связь поля с подписью.", { ...base, id: "select-city" }),
  single("width", "Измените ширину в px или процентах. Откройте список и сравните его ширину с полем.", {
    ...chosen,
    width: "80%"
  }),
  single("height", "Задайте высоту поля в px и проверьте положение меток.", { ...many, height: "64px" }),
  single("offsetTop", "Этот prop унаследован от InputLayout. Сейчас Select не передаёт его в обёртку.", {
    ...base,
    offsetTop: 80
  }),
  single("class", "Измените классы корневого элемента. Используйте классы, доступные в сборке.", {
    ...base,
    class: "shadow-lg"
  }),
  single("classes", "Настройте список, строки и подсветку совпадений. Введите часть названия в поиске.", {
    ...base,
    classes: styles
  })
]
function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: SelectProps,
  samples: Value[] = initial.multiple ? sets : [1, 2, 3, null]
): Scenario {
  return { id, title, description, keys, initial, samples }
}
const combinations = [
  example(
    "mapping",
    "Ключи и подписи",
    "Сопоставьте поля объекта с ключами и подписями. После смены схемы сравните текущий выбор с результатом пересоздания.",
    ["options", "keySelect", "valueSelect", "modelValue"],
    codes,
    ["MOW", "AER", 2, null]
  ),
  example(
    "badges",
    "Метки и очистка",
    "Выберите пять городов, ограничьте число меток и удалите одну из них.",
    ["multiple", "maxVisible", "badgeCloseButton", "clearable"],
    { ...many, maxVisible: 2, clearable: true }
  ),
  example(
    "filter",
    "Поиск и пустой результат",
    "Введите «мо», затем запрос без совпадений. Сравните его с пустым источником.",
    ["options", "searchable", "emptyText"],
    { ...base, searchable: true, emptyText: "Ничего не найдено" }
  ),
  example(
    "caption",
    "Подпись и оформление",
    "Сравните заполненное поле с пустым и смените режим подписи.",
    ["label", "labelMode", "mode", "required", "help"],
    { ...base, labelMode: "dynamic", mode: "filled", help: "Выберите город" }
  ),
  example(
    "states",
    "Ошибка и блокировка",
    "Заблокируйте поле с ошибкой. Сравните загрузку и отключённое состояние.",
    ["disabled", "loading", "invalid", "messageInvalid", "clearable"],
    { ...errors, clearable: true }
  ),
  example(
    "placement",
    "Размер и положение списка",
    "Сузьте поле, откройте список вверх или вниз и прокрутите страницу.",
    ["width", "height", "mode", "fixWindowProps"],
    { ...base, width: "75%", height: "48px", mode: "outlined", fixWindowProps: popup }
  )
]
const useCases = [
  example(
    "delivery",
    "Город доставки",
    "Очистите обязательное поле. Родитель показывает ошибку до следующего выбора.",
    ["required", "clearable", "messageInvalid", "disabled"],
    { ...chosen, required: true, clearable: true, messageInvalid: "Укажите город доставки" }
  ),
  example(
    "keyboard",
    "Выбор с клавиатуры",
    "Перейдите на поле клавишей Tab. Используйте Enter, стрелки, Home и End. Введите первую букву и закройте список клавишей Escape.",
    ["searchable", "multiple", "clearable"],
    { label: "Фрукты", options: strings, searchable: false, clearable: true },
    ["Яблоко", "Слива", null]
  ),
  example(
    "external",
    "Внешнее обновление",
    "Задайте 0, строку или отсутствующий ключ. Сравните модель с тем, что Select действительно показывает.",
    ["modelValue", "options", "multiple"],
    { options: [0, 1, 2, 3], label: "Приоритет", modelValue: 1 },
    [0, "0", 2, 99, [0, 1], null]
  ),
  example(
    "compound",
    "Группы и недоступные пункты",
    "Откройте группы и попробуйте выбрать недоступный пункт. Задайте options, чтобы заменить группы. Уберите prop крестиком для возврата.",
    ["multiple", "searchable", "options"],
    { label: "Направление", searchable: true },
    [1, 2, 3, null]
  ),
  example(
    "large",
    "Большой список",
    "Сравните 100 и 101 вариант на границе виртуализации. Найдите станцию по номеру и перейдите к концу списка.",
    ["searchable", "multiple", "maxVisible"],
    { label: "Станция", options: makeOptions(101), searchable: true, maxVisible: 2 },
    [1, 100, 101, 1000, null]
  ),
  example(
    "slots",
    "Собственные шаблоны",
    "Переключите slots для строки, выбранного города и пустого результата. Проверьте поиск без совпадений.",
    ["searchable", "multiple", "clearable", "emptyText"],
    { ...chosen, searchable: true, clearable: true, emptyText: "Нет вариантов" }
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
        "Настройте источник данных, ключи и поведение. Крестик рядом с настройкой убирает prop.",
        Object.values(groups).flat(),
        { ...base },
        [1, 2, [1, 3], [], null, undefined]
      )
    ]
  }
]

export function selectionText(items: Record<string, unknown>[], key?: string | null) {
  return items.map((item) => String(item[key ?? "value"] ?? "—")).join(", ") || "—"
}

const classKeys: (SelectClassKey | "root")[] = [
  "root",
  "base",
  "label",
  "help",
  "message",
  "before",
  "after",
  "animation",
  "control",
  "list",
  "option",
  "mark"
]
const scalar = (value: unknown) => typeof value === "string" || (typeof value === "number" && Number.isFinite(value))
export function parseSelectJson(key: string, raw: string) {
  const value = JSON.parse(raw)
  if (key === "modelValue") {
    if (value === null || scalar(value) || (Array.isArray(value) && value.every((v) => v === null || scalar(v))))
      return value
    throw new Error("Введите ключ, массив ключей или null. Строки заключите в кавычки.")
  }
  if (key === "options") {
    if (
      Array.isArray(value) &&
      value.every(
        (item) =>
          scalar(item) ||
          (item &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            Object.keys(item).length >= 2 &&
            Object.values(item).every(scalar))
      )
    )
      return value
    throw new Error("Нужен массив строк, чисел или объектов с ключом и подписью. Значения полей — строки или числа.")
  }
  if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("Нужен объект JSON.")
  if (key === "classes") {
    if (Object.entries(value).every(([k, v]) => classKeys.includes(k as SelectClassKey) && typeof v === "string"))
      return value
    throw new Error("Проверьте имена ключей Select и строки классов.")
  }
  if (
    key === "fixWindowProps" &&
    Object.entries(value).every(([k, v]) => {
      if (k === "strategy") return v === "fixed" || v === "absolute"
      if (k === "position")
        return typeof v === "string" && /^(top|bottom)(-left|-right)?$|^(left|right)(-top|-bottom)?$|^center$/.test(v)
      return (k === "marginPx" || k === "translatePx") && typeof v === "number" && Number.isFinite(v)
    })
  )
    return value
  throw new Error("Проверьте position, strategy, marginPx и translatePx.")
}
