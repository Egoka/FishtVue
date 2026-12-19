import type { PaginationProps } from "fishtvue/pagination"

export type Key = keyof PaginationProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: PaginationProps
  samples: Partial<PaginationProps>[]
}

export const groups = {
  "Модель и страницы": ["modelValue", "total", "pageSize", "pageSizes", "visiblePages"],
  "Отображение и управление": ["mode", "infoText", "pageSizeSelector", "navigationButtons", "class", "selectProps"]
} satisfies Record<string, Key[]>

export const choices = {
  mode: ["outlined", "filled", "underlined"]
} satisfies Partial<Record<Key, string[]>>

const base: PaginationProps = {
  modelValue: 3,
  total: 57,
  pageSize: 10,
  visiblePages: 5,
  infoText: true,
  pageSizeSelector: false,
  navigationButtons: true
}

const samples: Partial<PaginationProps>[] = [
  { modelValue: 1, total: 57, pageSize: 10 },
  { modelValue: 6, total: 57, pageSize: 10 },
  { modelValue: 1, total: 0, pageSize: 10 }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: PaginationProps,
  presets = samples
): Scenario {
  return { id, title, description, keys, initial, samples: presets }
}

function single(key: Key, description: string, value: unknown, initial: Partial<PaginationProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as PaginationProps)
}

const singles: Scenario[] = [
  single("modelValue", "Меняйте контролируемую страницу. Preview списка и update:modelValue показывают результат.", 4),
  single("mode", "Сравните outlined, filled и underlined, не меняя модель и количество страниц.", "filled"),
  single("pageSize", "Задайте число записей на страницу и сравните диапазон записей в preview.", 15),
  single("pageSizes", "Включите selector с пользовательскими размерами и выберите новый размер.", [5, 10, 25, 50], {
    pageSizeSelector: true
  }),
  single(
    "visiblePages",
    "Измените число одновременно показанных номеров и проверьте крайние страницы с многоточием.",
    9,
    { total: 987, pageSize: 10, modelValue: 48 }
  ),
  single(
    "total",
    "Меняйте общее число элементов. Проверьте ноль, меньше размера страницы и неполную последнюю страницу.",
    23
  ),
  single("infoText", "Показывайте диапазон текущих элементов и общее количество.", false),
  single(
    "pageSizeSelector",
    "Покажите selector размера страницы. Выберите значение и следите за обновлением v-model:page-size.",
    true,
    { pageSizes: [5, 10, 20, 50] }
  ),
  single("navigationButtons", "Скрывайте Previous/Next, сохраняя переход по номерам страниц.", false),
  single("class", "Добавьте класс корневому nav и проверьте его в DOM.", "rounded-xl border-2 border-emerald-500 px-3"),
  single(
    "selectProps",
    "Настройте вложенный Select размера страницы через публичные props.",
    { maxVisible: 5, searchable: false },
    { pageSizeSelector: true }
  )
]

const combinations: Scenario[] = [
  example(
    "empty",
    "Пустой набор",
    "При total=0 список записей пуст, номера страниц скрыты и кнопки навигации недоступны. Подходит для проверки начального пустого состояния.",
    ["total", "modelValue", "infoText", "navigationButtons"],
    { ...base, total: 0, modelValue: 1, infoText: true }
  ),
  example(
    "single-page",
    "Меньше одной страницы",
    "Если total не превышает pageSize, доступна только страница 1. Проверьте disabled-состояние переходов вперёд и назад.",
    ["total", "pageSize", "pageSizeSelector"],
    { ...base, total: 4, modelValue: 1, pageSize: 10, pageSizeSelector: true }
  ),
  example(
    "last-page",
    "Последняя неполная страница",
    "Для 57 элементов и pageSize 10 последняя страница содержит 7 записей. Previous доступна, Next отключена.",
    ["total", "pageSize", "modelValue", "infoText"],
    { ...base, total: 57, pageSize: 10, modelValue: 6, infoText: true }
  ),
  example(
    "many-pages",
    "Длинный список и многоточие",
    "Переходите между первой, средней и последней частью большого списка. Сравните видимые номера и aria-current.",
    ["total", "pageSize", "modelValue", "visiblePages", "mode"],
    { ...base, total: 987, pageSize: 10, modelValue: 48, visiblePages: 9, mode: "underlined" }
  ),
  example(
    "choose-size",
    "Переключение размера страницы",
    "Выберите новый размер из pageSizes. Список preview, pageSize и событие update:pageSize должны измениться вместе.",
    ["pageSizeSelector", "pageSizes", "pageSize", "modelValue", "total", "selectProps"],
    {
      ...base,
      total: 137,
      pageSize: 10,
      pageSizes: [5, 10, 20, 50],
      pageSizeSelector: true,
      modelValue: 2,
      selectProps: { maxVisible: 5, searchable: false }
    }
  ),
  example(
    "controlled-model",
    "Управляемая модель и программная навигация",
    "Проверяйте update:modelValue по клику и через exposed switchPage(). Кнопка focus() проверяет exposed метод корневого nav.",
    ["modelValue", "total", "pageSize", "navigationButtons"],
    { ...base, total: 240, pageSize: 20, modelValue: 3 }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настройте все props одновременно. Сравнивайте активную страницу, диапазон строк, события и размер selector.",
  Object.values(groups).flat(),
  { ...base, pageSizeSelector: true }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseSelectProps(raw: string): NonNullable<PaginationProps["selectProps"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new TypeError("Ожидается объект selectProps.")
  return parsed as NonNullable<PaginationProps["selectProps"]>
}
