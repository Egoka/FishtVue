---
title: Calendar
summary: Поле даты и времени с одиночным выбором, диапазоном и множественным выбором дней.
updated: 2026-12-18
stability: beta
since: 0.2.11
---

# Calendar

## 1. Overview

`Calendar` объединяет [InputLayout](./input-layout.md), [FixWindow](./fix-window.md) и одну из двух панелей. Для постоянного отображения сетки используй [DatePicker](./date-picker.md), для времени — [TimePicker](./time-picker.md). Установка отдельного календаря или его CSS не требуется.

## 2. How it's organized

[Calendar.vue:57](../../lib/calendar/Calendar.vue#L57) разрешает опции, [Calendar.d.ts:27](../../lib/calendar/Calendar.d.ts#L27) определяет контракт поля. Общие типы модели заданы в [CalendarTypes.d.ts:9](../../lib/date-picker/CalendarTypes.d.ts#L9). Обработчик выбора общий с DatePicker.

## 3. How it works

Поле форматирует входной `modelValue`. [open():320](../../lib/calendar/Calendar.vue#L320) монтирует панель и переводит фокус на день или первый сегмент времени. Изменения применяются сразу. По умолчанию выбор даты или второй границы закрывает панель. При `type="datetime"`, `type="time"` и `selection="multiple"` она остаётся открытой. Кнопка «Готово» закрывает её без повторного emit. При множественном выборе ширина поля определяет число видимых дат, остаток отображается как `+N`.

Во время выбора диапазона поле показывает предварительные границы. Первый Escape отменяет черновик, второй закрывает панель. При закрытии запоминается последняя страница до смены модели, вида или пояса. Явный `page` имеет приоритет.

Для значения вне `timeRules` поле сохраняет фактическое время и устанавливает `aria-invalid`. Коррекция происходит при выборе даты или редактировании времени. Когда модель пуста, [опорная дата](../../lib/date-picker/composables/useDateSelection.ts#L41) учитывает `minDate`, `maxDate` и `disabledDates`. При отсутствии допустимого дня редактор времени блокируется. Локаль поля применяется к подписям панели и действиям.

[Высота окна](../../lib/calendar/Calendar.vue#L253) зависит от свободного места около поля. На небольших экранах содержимое прокручивается, footer остаётся видимым.

## 4. Quick Start

```vue
<script setup lang="ts">
import { ref } from "vue"
import Calendar, { type CalendarValue } from "fishtvue/calendar"

const period = ref<CalendarValue>(null)
</script>

<template>
  <Calendar v-model="period" label="Отпуск" selection="range" format="DD.MM.YYYY" clearable />
</template>
```

## 5. Props

| Prop | Значения и назначение |
| --- | --- |
| `type` | `date` по умолчанию, `datetime` либо `time` |
| `selection` | `single` по умолчанию, `range` либо `multiple` только для дат |
| `modelValue` | `CalendarInputValue`, допустимые формы см. [calendarHandler](../utilities/calendarHandler.md) |
| `format`, `formats` | Маска поля имеет приоритет над `formats[type]`. Для даты по умолчанию `DD MMMM YYYY` |
| `separator` | `arrow`, `points` либо `none` между границами |
| `closeOnSelect`, `autoFocus` | Политика закрытия, открытие при mount |
| `fixWindowProps` | Размещение и закрытие панели. По умолчанию `bottom-left`, внешний click, отступ 5 px. `eventOpen` поддерживает hover, click, none и остальные события FixWindow |
| `mode` | `outlined`, `filled` или `underlined` для поля |
| Опции поля | `id`, `label`, `labelMode`, `placeholder`, `required`, `disabled`, `loading`, `help`, `invalid`, `messageInvalid`, `width`, `height`, `offsetTop`, `clearable` |

Опции сетки, локали и времени передаются прямо на поле. Полные списки приведены в [DatePicker](./date-picker.md) и [TimePicker](./time-picker.md).

## 6. Events / Emits + v-model contract

| Выбор | Значение emit | Очистка |
| --- | --- | --- |
| `single` | `Date` | `null` |
| `range` | `{ start: Date, end: Date }` по возрастанию | `null` |
| `multiple` | `Date[]` без повторов по дню, по возрастанию | `[]` |

Для принятого изменения вызываются `update:invalid(false)`, `update:modelValue` и `change:modelValue`. Внешнее обновление props не вызывает обратный emit. `active(boolean)` отражает открытие и закрытие. Из сетки передаются `update:page`, `update:view`, `day-click`, `day-focus`, `range-preview`, `week-click`.

## 7. Slots

`value({ value, text })` заменяет вывод значения. `before` и `after` относятся к InputLayout, `default` размещён рядом с FixWindow. Поддерживаются slots сетки и `timeHeader`. `footer({ value, clear, today })` замещает стандартный подвал. `today()` листает сетку к сегодняшнему дню.

## 8. Exposed methods

`open()`, `close()`, `toggle()`, `focus()`, `blur()`, `clear()`, `select(value)`. Для дат доступны `moveTo(date)`, `moveBy(n)`, `moveToSelection("start" | "end")`, `moveToToday()` и `setView(view)`. При необходимости они открывают панель. `componentCalendar` возвращает элемент поля.

## 9. Examples

```vue
<Calendar v-model="days" selection="multiple" :max-selected="5" clearable />
<Calendar v-model="meeting" type="datetime" hour-cycle="24"
  :time-rules="{ minutes: { interval: 15 } }" timezone="Europe/Moscow" />
<Calendar v-model="hours" type="time" selection="range" precision="second" />
```

## 10. Configuration & Customization

Явные props имеют приоритет над `componentsOptions.Calendar`, затем применяются настройки вложенной панели и defaults. `class` и `classes.root` относятся к корню. `classes` включает ключи InputLayout и `control`, `text`, `separator`, `counter`, `picker`. Для дней задавай `componentsOptions.DatePicker.classes.day`. Тема, dark mode и `unstyled` используют общую инфраструктуру FishtVue.

## 11. Form integration & validation

В [Form](./form.md) используй `typeComponent: "Calendar"`. `required` блокирует очистку, Form проверяет пустой массив при submit. В [Table](./table.md) фильтр по умолчанию выбирает период, редактор выбирает одну дату. Для списка дат задай `filterProps.selection = "multiple"`.

## 12. Accessibility & Security

Кнопка связана с label, сообщает `aria-expanded` и `aria-controls`. Enter, Space и ArrowDown открывают панель. Escape сначала отменяет незавершённое действие, затем закрывает панель. При закрытии клавиатурой фокус возвращается на поле. Текст значения и подсказок экранируется Vue.

## 13. TypeScript

Из `fishtvue/calendar` доступны `CalendarProps`, `CalendarOption`, `CalendarValue`, `CalendarInputValue`, `CalendarRange`, `CalendarEmits`, `CalendarSlots` и `CalendarExpose`. Для model используй `ref<CalendarValue>`, перед чтением сужай тип через `instanceof Date` и `Array.isArray`.

## 14. Compatibility & Stability

Новый API несовместим с `datePickerProps`, `range` и `ready`. См. [миграцию](../migration-guide.md#calendar-native).

## 15. Testing recipes

`pnpm test -- lib/calendar/Calendar.test.ts` проверяет SSR, ref, возврат фокуса, локаль, обновления, очистку и slots. Интеграции проверяются тестами Form и Table.

## 16. Troubleshooting / FAQ

Если панель должна оставаться открытой после выбора, задай `:close-on-select="false"`. Если метка отличается на сервере и клиенте, укажи одинаковый `timezone`.

## 17. Related

[DatePicker](./date-picker.md) · [TimePicker](./time-picker.md) · [История аудита](../issues/calendar.md)

## 18. Known issues & limitations

Ручной набор в поле отсутствует. Строки принимаются через model и преобразуются в Date. Множественный выбор доступен только для календарных дней. В режиме времени методы навигации по датам не выполняют действий. При пустой модели поиск опорной даты идёт на расстояние до 366 дней от сегодняшнего дня, ограниченного ближайшей границей. Для более длинных запретов передай допустимую дату явно.
