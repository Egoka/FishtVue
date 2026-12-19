import type { LoadingProps } from "fishtvue/loading"

export type Key = keyof LoadingProps
export type Placement = "inline" | "centered"
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: LoadingProps
  samples: Partial<LoadingProps>[]
}

export const groups = {
  type: ["type"],
  animationDuration: ["animationDuration"],
  size: ["size"],
  color: ["color"],
  class: ["class"],
  classes: ["classes"]
} as const satisfies Record<string, Key[]>

export const choices = {
  type: ["simple", "spinner", "bars", "AtomSpinner", "OrbitSpinner"],
  color: ["currentColor", "emerald", "#2563eb", "#e11d48"]
} as const

const base: LoadingProps = { type: "simple", animationDuration: 1500, size: 32, color: "currentColor" }

function scenario(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: LoadingProps,
  samples: Partial<LoadingProps>[] = []
): Scenario {
  return { id, title, description, keys, initial, samples }
}

const singles: Scenario[] = [
  scenario(
    "type",
    "type",
    "Выберите одну из SVG- и Epic-анимаций. В списке показаны несколько характерных значений большого type union.",
    ["type"],
    { ...base },
    [{ type: "simple" }, { type: "bars" }, { type: "spinner" }, { type: "AtomSpinner" }, { type: "OrbitSpinner" }]
  ),
  scenario(
    "animationDuration",
    "animationDuration",
    "Задайте длительность анимации в миллисекундах. Prop принимает любое число, в том числе значения вне рекомендованных пресетов.",
    ["animationDuration"],
    { ...base, animationDuration: 2000 },
    [{ animationDuration: 1000 }, { animationDuration: 1500 }, { animationDuration: 3000 }, { animationDuration: 450 }]
  ),
  scenario(
    "size",
    "size",
    "Меняйте размер индикатора в пикселях. Значение передаётся дочерней анимации и задаёт ширину и высоту контейнера.",
    ["size"],
    { ...base, size: 48 },
    [{ size: 16 }, { size: 32 }, { size: 64 }, { size: 96 }]
  ),
  scenario(
    "color",
    "color",
    "Сравните currentColor, токен палитры и CSS hex-цвет. Неизвестный токен в dev-режиме выводит предупреждение и использует currentColor.",
    ["color"],
    { ...base, color: "emerald" },
    [{ color: "currentColor" }, { color: "emerald" }, { color: "#2563eb" }, { color: "#e11d48" }]
  ),
  scenario(
    "class",
    "class",
    "Передайте CSS-класс корневому элементу data-loading. Проверяйте размер контейнера и пользовательские стили вместе с текущими.",
    ["class"],
    { ...base, class: "rounded-full opacity-80" }
  ),
  scenario(
    "classes",
    "classes",
    "Настройте единственную точку расширения classes.root. Ошибочный JSON оставляет последнее применённое значение.",
    ["classes"],
    { ...base, classes: { root: "rounded-full ring-2 ring-emerald-500" } }
  )
]

const combinations: Scenario[] = [
  scenario(
    "type-family",
    "SVG и Epic варианты",
    "Сравните минимальный SVG, несколько SVG-анимаций и Epic-анимации. Измените тип через быстрые примеры или селектор.",
    ["type"],
    { ...base },
    [{ type: "simple" }, { type: "pulse" }, { type: "spinner" }, { type: "AtomSpinner" }, { type: "OrbitSpinner" }]
  ),
  scenario(
    "scaled-action",
    "Индикатор в ожидании действия",
    "Сочетайте type, size, color и animationDuration. Переключатель ожидания показывает, как индикатор появляется и исчезает в интерфейсе.",
    ["type", "size", "color", "animationDuration"],
    {
      type: "spinner",
      size: 24,
      color: "#2563eb",
      animationDuration: 1200
    },
    [
      { type: "bars", size: 20, color: "emerald", animationDuration: 1000 },
      { type: "OrbitSpinner", size: 40, color: "#e11d48", animationDuration: 2000 },
      { type: "simple", size: 56, color: "currentColor", animationDuration: 450 }
    ]
  ),
  scenario(
    "palette-size",
    "Размер и цвет из темы",
    "Проверьте токен палитры вместе с размером и типом. Переключите размещение между строкой текста и центрированным контейнером.",
    ["type", "size", "color"],
    {
      type: "bars",
      size: 40,
      color: "emerald"
    },
    [
      { type: "bars", size: 24, color: "emerald" },
      { type: "pulse", size: 48, color: "#2563eb" },
      { type: "AtomSpinner", size: 64, color: "#e11d48" }
    ]
  ),
  scenario(
    "root-classes",
    "Классы и расположение",
    "Сравните class и classes.root на одном корневом элементе. Выберите размещение родительского содержимого, чтобы проверить inline и центрированный варианты.",
    ["class", "classes"],
    {
      ...base,
      class: "opacity-80",
      classes: { root: "rounded-full ring-2 ring-emerald-500" }
    },
    [
      { class: "opacity-100", classes: { root: "ring-1 ring-blue-500" } },
      { class: "scale-110", classes: { root: "rounded-full ring-2 ring-rose-500" } }
    ]
  )
]

const custom = scenario(
  "custom",
  "Своя комбинация",
  "Настройте все props, видимость состояния ожидания и размещение в родительском содержимом.",
  Object.values(groups).flat(),
  { ...base }
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseClasses(raw: string): NonNullable<LoadingProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw new Error("Ожидается объект classes с ключом root.")
  const root = (parsed as Record<string, unknown>).root
  if (root !== undefined && typeof root !== "string") throw new Error("Значение classes.root должно быть строкой.")
  return parsed as NonNullable<LoadingProps["classes"]>
}
