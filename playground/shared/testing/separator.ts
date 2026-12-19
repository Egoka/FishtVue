import type { SeparatorProps } from "fishtvue/separator"

export type Key = keyof SeparatorProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: SeparatorProps
  samples: Partial<SeparatorProps>[]
}

export const groups = {
  "Расположение и содержимое": ["orientation", "contentPosition"],
  "Линия и оформление": ["gradient", "depth", "class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  orientation: ["horizontal", "vertical"],
  contentPosition: ["start", "center", "end", "full"],
  gradient: ["none", "boolean", "5", "20", "50", "90", "100", "range-30-60", "range-60-30"],
  depth: [0, 1, 2, 3, 4, 5, 6, 7],
  content: ["OR", "Section title", "Подпись раздела"]
} as const

const base: SeparatorProps = { orientation: "horizontal", contentPosition: "center", depth: 1 }
const samples: Partial<SeparatorProps>[] = [
  { orientation: "horizontal", contentPosition: "center", gradient: true, depth: 1 },
  { orientation: "vertical", contentPosition: "start", gradient: [30, 60], depth: 2 },
  { orientation: "horizontal", contentPosition: "full", gradient: [60, 30], depth: 4 }
]

function example(id: string, title: string, description: string, keys: Key[], initial: SeparatorProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<SeparatorProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as SeparatorProps)
}

const singles: Scenario[] = [
  single(
    "orientation",
    "Переключите горизонтальный и вертикальный разделитель. Для vertical нужен контейнер с заданной высотой; ARIA-атрибут меняется вместе с ориентацией.",
    "vertical"
  ),
  single(
    "contentPosition",
    "Сравните логические start/end, центрирование и full. Попробуйте переключить RTL ниже: start и end должны следовать направлению текста.",
    "start"
  ),
  single(
    "gradient",
    "Переключите gradient между выключенным, boolean, числом и парой значений. Справа отображаются нормализованные exposed gradient и gradientLength.",
    true
  ),
  single(
    "depth",
    "Изменяйте толщину линии от 0 до 7 px. Проверяйте граничную нормализацию: в текущей реализации depth=0 отображается как 1 px.",
    4
  ),
  single(
    "class",
    "Добавьте класс корневому элементу, например rounded-xl bg-sky-50 px-3 dark:bg-sky-950.",
    "rounded-xl bg-sky-50 px-3 dark:bg-sky-950"
  ),
  single(
    "classes",
    "Проверьте общие и частные классы сегментов, линии и текста. Если общий и частный ключ конфликтуют, частный применяется последним.",
    {
      segment: "px-1",
      segmentStart: "bg-emerald-100",
      segmentEnd: "bg-amber-100",
      line: "via-sky-500",
      content: "font-semibold text-violet-700"
    }
  )
]

const combinations: Scenario[] = [
  example(
    "horizontal-caption",
    "Горизонтальный разделитель с подписью",
    "Проверьте слот и выравнивание подписи, затем смените contentPosition и текст. Корень сохраняет role=separator, а декоративные линии скрыты от accessibility tree.",
    ["orientation", "contentPosition", "gradient", "depth"],
    { ...base, orientation: "horizontal", contentPosition: "center", gradient: [30, 60], depth: 2 }
  ),
  example(
    "vertical-sections",
    "Вертикальное деление колонок",
    "Измените подпись и позицию, затем переключите RTL. Проверьте aria-orientation=vertical и одинаковую высоту сегментов с контейнером.",
    ["orientation", "contentPosition", "gradient", "depth"],
    { ...base, orientation: "vertical", contentPosition: "center", gradient: true, depth: 2 }
  ),
  example(
    "full-content",
    "Контент без линий",
    "Режим full растягивает контент по ширине или высоте разделителя и не выводит декоративные сегменты. Сравните с center и пустым slot.",
    ["contentPosition", "orientation", "depth"],
    { ...base, orientation: "horizontal", contentPosition: "full", depth: 1 }
  ),
  example(
    "gradient-range",
    "Направление и диапазон градиента",
    "Сравните одиночный gradient, пару [начало, длина] и граничные значения 90/100. CSS custom properties можно увидеть на линиях в DOM.",
    ["gradient", "contentPosition", "orientation"],
    { ...base, gradient: [30, 60], contentPosition: "center" }
  ),
  example(
    "rtl-logical",
    "Логическое положение в RTL",
    "Включите RTL-контейнер и переключайте start/end. Сегменты и направление горизонтального градиента должны зеркалиться логически.",
    ["contentPosition", "orientation", "gradient"],
    { ...base, contentPosition: "start", orientation: "horizontal", gradient: true }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Настройте все props, содержимое default slot, RTL-контекст и classes. Сравнивайте геометрию, сегменты, ARIA-атрибуты и exposed значения.",
  Object.values(groups).flat(),
  { ...base }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseClasses(raw: string): NonNullable<SeparatorProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<SeparatorProps["classes"]>
}
