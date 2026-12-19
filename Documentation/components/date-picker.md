---
title: DatePicker
summary: Встроенная сетка дней, периодов и отметок с опциональным выбором времени.
updated: 2026-12-18
stability: beta
since: unreleased
---

# DatePicker

## 1. Overview

`DatePicker` отображает сетку без поля и popup. Может работать отдельно или внутри [Calendar](./calendar.md).

## 2. How it's organized

[DatePicker.vue:140](../../lib/date-picker/DatePicker.vue#L140) собирает панели. [calendarGrid.ts:37](../../lib/date-picker/utils/calendarGrid.ts#L37) рассчитывает недели. Состояние навигации и выбора разделено между `useCalendarPages` и `useDateSelection`. `DatePickerNavigation` отвечает за месяцы и годы, `DatePickerDay` отображает состояние ячейки.

## 3. How it works

[Первый клик:129](../../lib/date-picker/composables/useDateSelection.ts#L129) в диапазоне запоминает начало. Наведение и фокус показывают предварительный интервал. Второй клик упорядочивает границы. [constraints():88](../../lib/date-picker/utils/datePattern.ts#L88) проверяет все пересечения с запретами. В режиме `multiple` повторный клик снимает выбор. В режиме `datetime` смена дня сохраняет время соответствующей границы.

Начало недели определяется локалью, явный `firstDayOfWeek` важнее. Для ISO используется четверг строки. [Ограничение страниц](../../lib/date-picker/composables/useCalendarPages.ts#L48) учитывает весь видимый период. При адаптации к ширине учитывается колонка номеров недель. Варианты `left-outside` и `right-outside` выносят номера за пределы семи столбцов дат.

Подсказка по умолчанию включает дату. Укажи `formats.dayPopover: ""`, чтобы оставить только подпись. [Заливка](../../lib/date-picker/components/DatePickerDay.vue#L64) объединяет дни конечного интервала без повторений. При наведении `aria-selected` сохраняет подтверждённое значение.

## 4. Quick Start

```vue
<script setup lang="ts">
import { ref } from "vue"
import DatePicker, { type CalendarValue } from "fishtvue/date-picker"

const days = ref<CalendarValue>([])
</script>

<template>
  <DatePicker v-model="days" selection="multiple" :max-selected="3"
    :first-day-of-week="1" :disabled-dates="{ repeat: { weekdays: [6, 7] } }" />
</template>
```

## 5. Props

| Группа | Props |
| --- | --- |
| Модель | `modelValue`, `selection` (`single`, `range`, `multiple`), `type` (`date` или `datetime`), `maxSelected`, `disabled`, `required` |
| Страницы | `view` (`month`, `week`, `day`), `page`, `minPage`, `maxPage`, `navigation`, `swipe`, `pageTransition` (`slide-h`, `slide-v`, `fade`, `none`) |
| Стартовая позиция | `initialPagePosition` от 1, отрицательные значения отсчитываются от правого края. Позиция ограничена числом видимых панелей |
| Навигация в заголовке | `navVisibility` по умолчанию `click`. Дополнительно можно открывать навигацию при `hover`, `focus` или `hover-focus` |
| Дневной вид | `dayContext="week"` показывает неделю с шагом в один день, `dayContext="day"` оставляет одну дату. По умолчанию одна панель показывает неделю, несколько панелей показывают по одной дате |
| Геометрия | `rows` и `columns` по 1, `step` по числу видимых страниц, `expanded`, `trimWeeks` по умолчанию включён |
| Заголовки | `titlePosition`, `titleFormat`, `weekdayFormat`, `formats.title`, `formats.weekdays`, `formats.navMonths`, `formats.dayPopover` |
| Недели | `firstDayOfWeek` от 1 (пн) до 7 (вс), `weekNumbers`, `isoWeekNumbers`, `weekNumberPosition` (`left`, `right` и варианты `-outside`) |
| Ограничения | Включительные `minDate` и `maxDate`, `disabledDates`. Пределы страниц по умолчанию определяются границами дат |
| Оформление | `color`, `transparent`, `bordered`, `attributes`, `selectionAttribute`, `previewAttribute` |
| Время | `locale`, `timezone` и параметры [TimePicker](./time-picker.md) |

Правила принимают дату, интервал `{ start, end }`, предикат, повторение или массив. В [CalendarRepeatRule:21](../../lib/date-picker/CalendarTypes.d.ts#L21) предусмотрены `every` (день, неделя, месяц, год), `interval`, `from`, `until`, `weekdays`, `days`, `weeks`, `months`, `years`, `ordinalWeekdays` и альтернативы `on`. Дни и недели допускают отрицательный отсчёт с конца месяца. `ordinalWeekdays: [[-1, 5]]` означает последнюю пятницу.

## 6. Events / Emits + v-model contract

`update:modelValue` передаёт Date, завершённый диапазон, массив или null. `update:page` передаёт дату начала страницы, `update:view` — вид. `day-click` и `day-focus` передают `CalendarDay`, `range-preview` — диапазон или null, `week-click` — массив дней строки.

## 7. Slots

`header`, `title`, `prevButton`, `nextButton` получают `{ page, title, prev, next, toggle }`. `weekday` получает `{ date, label }`, `weekNumber` — `{ week, number }`. Для `day` и `dayPopover` доступны `{ day, attributes }`. Есть `timeHeader` и `footer({ value, clear, today })`.

## 8. Exposed methods

`componentDatePicker`, `prev()`, `next()`, `moveBy(n)`, `moveTo(date)`, `moveToToday()`, `moveToSelection("start" | "end")`, `cancelPreview()`, `setView(view)`, `focusDate(date?)`, `select(value)`, `clear()`.

## 9. Examples

```vue
<DatePicker :attributes="[
  { dates: { repeat: { weekdays: [1] } }, dot: { color: 'green' }, popover: { label: 'Встреча' } },
  { dates: { start: '2026-12-01', end: '2026-12-05' }, highlight: { fill: 'light' } }
]" :columns="2" week-numbers />
```

`order` задаёт порядок отметок, `key` идентифицирует их, `data` хранит данные приложения. Допускаются `bar`, `dot`, `content` и `highlight` с `fill` из `solid`, `light` и `outline`. У фона интервала настраиваются `start`, `middle`, `end`. Для взаимодействия с содержимым подсказки укажи `popover.interactive`.

## 10. Configuration & Customization

`componentsOptions.DatePicker` задаёт defaults. Корень принимает `class` и `classes.root`. Ключи `classes` перечислены в [DatePicker.d.ts:13](../../lib/date-picker/DatePicker.d.ts#L13), включая `grid`, `day`, `dayContent`, `highlight`, `dot`, `bar` и `animation`.

## 11. Form integration & validation

Для поля с label и ошибками используй [Calendar](./calendar.md). `required` запрещает очистку. Внешняя модель остаётся под контролем приложения.

## 12. Accessibility & Security

В сетке один доступный день имеет `tabindex="0"`. Стрелки перемещают фокус, Home/End выбирают край недели, PageUp/PageDown листают месяцы, с Alt — годы. Escape отменяет preview или закрывает навигацию. Направление стрелок учитывает RTL. Подпись подсказки выводится текстом.

## 13. TypeScript

`DatePickerProps`, `DatePickerOption`, `DatePickerExpose` и типы дат экспортируются из `fishtvue/date-picker`. [DatePicker.d.ts:29](../../lib/date-picker/DatePicker.d.ts#L29) описывает props панели.

## 14. Compatibility & Stability

Собственный компонент FishtVue. Для SSR без выбранной даты передавай `page`, если сетку нужно построить на сервере.

## 15. Testing recipes

`pnpm test -- lib/date-picker/DatePicker.test.ts` проверяет передачу функции `cls` без предупреждений Vue, високосные годы, ISO-недели, клавиатуру, свайп, запреты, slots и диапазоны.

## 16. Troubleshooting / FAQ

Если стрелка недоступна, проверь `minPage`, `maxPage` и границы дат. Число видимых колонок уменьшается на узком экране.

## 17. Related

[Calendar](./calendar.md) · [TimePicker](./time-picker.md) · [calendarHandler](../utilities/calendarHandler.md)

## 18. Known issues & limitations

`multiple` совместим только с `date`. Для очень длинного диапазона с предикатом проверка может пройти по каждому дню. Навигация клавиатурой ищет ближайшую доступную дату в пределах 366 дней.
