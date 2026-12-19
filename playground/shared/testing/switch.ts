import type { SwitchClassKey, SwitchProps } from "fishtvue/switch"

export type Key = keyof SwitchProps
export type Sample = { label: string; value: SwitchProps["modelValue"] }
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: SwitchProps
  samples: Sample[]
  searchTerms?: string[]
}

export const groups = {
  Значение: ["modelValue", "switchingType"],
  "Подпись и помощь": ["label", "required", "help"],
  Состояние: ["disabled", "id"],
  "Внешний вид": ["mode", "rounded", "iconActive", "iconInactive"],
  "CSS-классы": ["class", "classes"]
} satisfies Record<string, Key[]>

export const styles = {
  root: "rounded-xl bg-emerald-50 p-4",
  control: "ring-2 ring-emerald-500 ring-offset-2",
  label: "font-semibold text-emerald-800",
  help: "text-xs"
} satisfies NonNullable<SwitchProps["classes"]>

const base: SwitchProps = { modelValue: false, label: "Уведомления" }
const values: Sample[] = [
  { label: "Включено", value: true },
  { label: "Выключено", value: false },
  { label: "null", value: null },
  { label: "undefined", value: undefined }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: SwitchProps,
  samples = values
): Scenario {
  return { id, title, description, keys, initial, samples }
}

function single(key: Key, description: string, initial: SwitchProps): Scenario {
  return example(key, key, description, [key], initial)
}

const singles = [
  single("modelValue", "Меняйте значение кнопками и самим контролом. Сравните null и undefined с false.", base),
  single("switchingType", "Переключите механизм и проверьте роль, клавиатурное управление и отправку формы.", {
    ...base,
    switchingType: "switch"
  }),
  single("label", "Измените подпись и проверьте переключение мышью и клавиатурой.", base),
  single("required", "Проверьте отметку обязательности рядом с подписью.", { ...base, required: true }),
  single("help", "Откройте подсказку с иконки и сравните текст с пользовательским слотом.", {
    ...base,
    help: "Включите уведомления, чтобы получать обновления"
  }),
  single("disabled", "Попробуйте переключить disabled-контрол мышью, Space и Enter.", {
    ...base,
    disabled: true
  }),
  single("id", "Измените id и проверьте имя поля в FormData.", { ...base, id: "notifications" }),
  single("mode", "Сравните визуальные режимы компонента.", { ...base, mode: "filled" }),
  single("rounded", "Измените скругление и проверьте значение full.", { ...base, rounded: 8 }),
  single("iconActive", "Задайте иконку для включённого состояния.", {
    ...base,
    modelValue: true,
    iconActive: "check"
  }),
  single("iconInactive", "Задайте иконку для выключенного состояния.", {
    ...base,
    iconInactive: "x-mark"
  }),
  single("class", "Добавьте класс корневому элементу и проверьте его в DOM.", { ...base, class: "shadow-lg" }),
  single("classes", "Настройте классы контрола, подписи и подсказки раздельно.", { ...base, classes: styles })
]

const combinations = [
  example(
    "switch-icons",
    "Switch и иконки",
    "Проверьте иконки в обоих состояниях и размер круглого переключателя.",
    ["switchingType", "iconActive", "iconInactive", "rounded"],
    {
      ...base,
      switchingType: "switch",
      iconActive: "check",
      iconInactive: "x-mark",
      rounded: "full"
    }
  ),
  example(
    "checkbox-required",
    "Checkbox и обязательная подпись",
    "Сравните нативный checkbox с режимом switch, отметкой и помощью.",
    ["switchingType", "required", "label", "help"],
    {
      ...base,
      switchingType: "checkbox",
      required: true,
      help: "Это поле обязательно"
    }
  ),
  example(
    "filled-disabled",
    "Оформление и блокировка",
    "Проверьте disabled-вид для заполненного режима и собственных классов.",
    ["mode", "disabled", "classes"],
    {
      ...base,
      mode: "filled",
      disabled: true,
      classes: { control: "opacity-70", label: "text-neutral-500" }
    }
  ),
  example(
    "label-slot",
    "Слот вместо label prop",
    "Сравните обычную подпись с произвольным содержимым default slot.",
    ["label", "required"],
    {
      ...base,
      label: "Настройки"
    }
  ),
  example(
    "help-slot",
    "Пользовательская подсказка",
    "Подмените содержимое tooltip через help slot и проверьте переносы строк.",
    ["help", "label"],
    {
      ...base,
      help: "Подсказка из prop"
    }
  ),
  example(
    "null-model",
    "Начальное неопределённое значение",
    "Проверьте, как первый toggle переводит null или undefined в boolean.",
    ["modelValue", "switchingType"],
    {
      ...base,
      modelValue: null,
      switchingType: "switch"
    }
  )
]

const useCases = [
  example(
    "notifications",
    "Настройки уведомлений",
    "Проверьте несколько независимых предпочтений и состояния доступности.",
    ["modelValue", "label", "help", "disabled"],
    {
      modelValue: true,
      label: "Новые сообщения",
      help: "Отправлять push-уведомления",
      id: "new-messages"
    }
  ),
  example(
    "consent",
    "Согласие с условиями",
    "Проверьте обязательную настройку в checkbox-режиме.",
    ["modelValue", "label", "required", "switchingType"],
    {
      modelValue: false,
      label: "Я согласен с условиями",
      required: true,
      switchingType: "checkbox",
      id: "terms"
    }
  ),
  example(
    "form-data",
    "Отправка HTML-формы",
    "Переключите значение и отправьте форму, чтобы увидеть итоговый FormData.",
    ["modelValue", "label", "switchingType", "id"],
    {
      ...base,
      label: "Получать обновления",
      switchingType: "switch",
      id: "updates"
    }
  ),
  example(
    "styled-preference",
    "Брендированная настройка",
    "Сочетайте внешний вид, подпись, иконки и точечные классы.",
    ["mode", "rounded", "iconActive", "label", "classes"],
    {
      ...base,
      modelValue: true,
      mode: "outlined",
      rounded: 6,
      iconActive: "check",
      classes: { label: "font-semibold text-emerald-800", control: "ring-1 ring-emerald-500" }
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
        "Изменяйте props, переключайте механизм и стили. Удалите значение крестиком, чтобы проверить default.",
        Object.values(groups).flat(),
        { ...base },
        values
      )
    ]
  }
]

const classKeys: (SwitchClassKey | "root")[] = ["root", "control", "label", "help"]
export function parseSwitchClasses(raw: string): NonNullable<SwitchProps["classes"]> {
  const value: unknown = JSON.parse(raw)
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([key, classes]) => classKeys.includes(key as SwitchClassKey | "root") && typeof classes === "string"
    )
  )
    return value as NonNullable<SwitchProps["classes"]>
  throw new Error("Укажите объект со строками классов для ключей root, control, label и help.")
}
