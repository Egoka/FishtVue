import type { MenuGroupData, MenuProps } from "fishtvue/menu"

export type Key = keyof MenuProps
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: MenuProps
  samples: Partial<MenuProps>[]
}

export const groups = {
  "Режим и раскладка": ["mode", "orientation", "firstLetter", "onlyIcons", "width", "height"],
  "Данные и выбор": ["groups", "selected", "title", "separator", "fixWindowProps"],
  Стилизация: ["class", "classes"]
} satisfies Record<string, Key[]>

export const choices = {
  mode: ["outlined", "filled", "underlined", "text"],
  orientation: ["vertical", "horizontal"],
  width: ["", "220px", "320px", "100%"],
  height: ["", "180px", "260px", "360px"]
} satisfies Partial<Record<Key, readonly (string | number)[]>>

export function makeGroups(count: number, disabled: number[] = []): MenuGroupData[] {
  const titles = ["Обзор", "Проекты", "Отчёты", "Настройки", "Участники", "Интеграции"]
  const total = Math.max(0, Math.min(40, Math.floor(count)))
  const items = Array.from({ length: total }, (_, index) => ({
    _key: `menu-item-${index + 1}`,
    title: titles[index % titles.length] + (index >= titles.length ? ` ${index + 1}` : ""),
    icon: index % 3 === 0 ? "Home" : index % 3 === 1 ? "Folder" : "ChartBar",
    info: index === 1 ? "⌘ P" : index === 2 ? "3 новых" : undefined,
    disabled: disabled.includes(index),
    onClick: undefined,
    ...(index === 1
      ? {
          menu: {
            title: "Проекты",
            groups: [
              {
                title: "Недавние",
                items: [
                  { _key: "project-atlas", title: "Атлас", icon: "Folder", info: "A" },
                  { _key: "project-orbit", title: "Орбита", icon: "Folder", disabled: true }
                ]
              },
              {
                title: "Действия",
                items: [{ _key: "project-create", title: "Создать проект", icon: "Plus" }]
              }
            ]
          }
        }
      : {})
  }))
  return [
    { title: "Рабочее пространство", items: items.slice(0, Math.min(3, total)) },
    { title: "Инструменты", items: items.slice(3) }
  ].filter((group) => group.items?.length)
}

const base: MenuProps = {
  groups: makeGroups(6, [4]),
  title: "Рабочее пространство",
  mode: "outlined",
  selected: false,
  orientation: "vertical",
  firstLetter: false,
  onlyIcons: false,
  separator: { visible: true },
  fixWindowProps: { openDelay: 100, eventOpen: "hover", eventClose: "hover" }
}

const samples: Partial<MenuProps>[] = [
  { groups: makeGroups(5), selected: false },
  { groups: makeGroups(6), selected: true, orientation: "vertical" },
  { groups: makeGroups(5, [0, 3]), orientation: "horizontal", mode: "filled" },
  { groups: makeGroups(5), onlyIcons: true, fixWindowProps: { eventOpen: "click", eventClose: "click", openDelay: 0 } }
]

function example(id: string, title: string, description: string, keys: Key[], initial: MenuProps): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, value: unknown, initial: Partial<MenuProps> = {}): Scenario {
  return example(key, key, description, [key], { ...base, ...initial, [key]: value } as MenuProps)
}

const singles: Scenario[] = [
  single("mode", "Сравните outlined, filled и underlined, сохраняя один набор пунктов.", "filled"),
  single("selected", "Разрешите выбор пунктов и сравните активное состояние при клике и навигации с клавиатуры.", true),
  single("orientation", "Проверьте вертикальную и горизонтальную раскладку и направление стрелок.", "horizontal"),
  single("firstLetter", "Показывайте первую букву заголовка, если у пункта нет icon.", true, {
    groups: [{ items: [{ _key: "letter", title: "Профиль без иконки" }] }]
  }),
  single("onlyIcons", "Сверните пункты до иконок. Откройте подменю кликом и проверьте всплывающие подписи.", true, {
    fixWindowProps: { eventOpen: "click", eventClose: "click", openDelay: 0 }
  }),
  single("width", "Задайте ширину в CSS-строке или числом в пикселях.", "320px"),
  single("height", "Ограничьте высоту длинного меню, чтобы проверить внутреннюю прокрутку.", "180px"),
  single("class", "Добавьте класс корневому меню и проверьте его на data-menu.", "rounded-xl border-emerald-500"),
  single("classes", "Переопределите отдельные элементы через карту classes.", {
    item: "text-emerald-700",
    groupTitle: "tracking-widest",
    itemSelected: "bg-emerald-100"
  }),
  single("title", "Задайте заголовок и сравните стандартный и кастомный title slot.", "Разделы"),
  single(
    "separator",
    "Скройте разделители или добавьте в них icon. Для горизонтального меню ориентация адаптируется.",
    { visible: true, icon: "Plus" }
  ),
  single("fixWindowProps", "Настройте открытие подменю, событие закрытия и задержку.", {
    eventOpen: "click",
    eventClose: "click",
    openDelay: 0
  }),
  single(
    "groups",
    "Измените группы и пункты. JSON позволяет менять заголовок, disabled, info и вложенное menu.",
    makeGroups(4, [2])
  )
]

const combinations: Scenario[] = [
  example(
    "selection",
    "Выбор пунктов",
    "Включите selected, затем выберите пункты мышью и клавиатурой. Следите за aria-current, подсветкой и журналом item-click.",
    ["groups", "selected", "mode"],
    { ...base, selected: true }
  ),
  example(
    "horizontal",
    "Горизонтальная навигация",
    "Группы и пункты выстраиваются в строку. Проверьте разделители групп и движение фокуса стрелками влево и вправо.",
    ["groups", "orientation", "separator", "width"],
    { ...base, orientation: "horizontal", width: "100%" }
  ),
  example(
    "icon-menu",
    "Компактное меню с подменю",
    "onlyIcons переводит запуск submenu на click. Наведите фокус и нажмите Enter, затем проверьте подписи и переключение между пунктами.",
    ["groups", "onlyIcons", "fixWindowProps", "mode"],
    { ...base, onlyIcons: true, fixWindowProps: { eventOpen: "click", eventClose: "click", openDelay: 0 } }
  ),
  example(
    "nested",
    "Вложенность и недоступные пункты",
    "Раскройте «Проекты» наведением или клавиатурой. Пункт «Орбита» недоступен. Проверьте переход фокуса в подменю и возврат стрелкой влево или Escape.",
    ["groups", "orientation", "fixWindowProps"],
    { ...base, fixWindowProps: { eventOpen: "hover", eventClose: "hover", openDelay: 0 } }
  ),
  example(
    "keyboard",
    "Клавиатура и ARIA",
    "Tab фокусирует меню. Стрелки перемещают active item, Home и End переходят к границам, Enter и Space активируют пункт, typeahead ищет по первой букве. Disabled item должен пропускаться.",
    ["groups", "orientation", "selected"],
    { ...base, selected: true }
  ),
  example(
    "slots",
    "Scoped slots и события",
    "Включайте title, item, item-info и footer slots. Наведение и клик обновляют журнал с именем пункта и именем события.",
    ["groups", "title", "selected"],
    { ...base, title: "Навигация" }
  ),
  example(
    "empty",
    "Пустое меню",
    "Уберите все группы в JSON, затем верните пункты. Root не отображается, пока список пуст.",
    ["groups", "title"],
    { ...base, groups: [] }
  )
]

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Границы и практические сочетания", items: combinations },
  {
    title: "Свободная проверка",
    items: [
      example(
        "custom",
        "Своя комбинация",
        "Меняйте все props, слоты и структуру меню. Сравнивайте отображение, active/selected состояние и события.",
        Object.values(groups).flat(),
        { ...base }
      )
    ]
  }
]

export function parseGroups(raw: string): MenuGroupData[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new TypeError("Ожидается массив групп меню.")
  for (const group of parsed) {
    if (!group || typeof group !== "object" || Array.isArray(group))
      throw new TypeError("Каждая группа должна быть объектом.")
    const record = group as Record<string, unknown>
    if (
      record.items !== undefined &&
      (!Array.isArray(record.items) ||
        record.items.some(
          (item: unknown) =>
            !item ||
            typeof item !== "object" ||
            Array.isArray(item) ||
            typeof (item as Record<string, unknown>).title !== "string"
        ))
    )
      throw new TypeError("Каждый пункт должен быть объектом со строковым title.")
  }
  return parsed as MenuGroupData[]
}

export function parseClasses(raw: string): NonNullable<MenuProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  return parsed as NonNullable<MenuProps["classes"]>
}
