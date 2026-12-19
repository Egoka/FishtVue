---
title: TimePicker
summary: Выбор времени одного момента или начала и конца периода.
updated: 2026-12-19
stability: beta
since: unreleased
---

# TimePicker

## 1. Overview

`TimePicker` отображает одну или две строки сегментов времени. Его используют [Calendar](./calendar.md) в режиме `time` и [DatePicker](./date-picker.md) в режиме `datetime`.

## 2. How it's organized

[TimePicker.vue:29](../../lib/time-picker/TimePicker.vue#L29) разрешает конфигурацию и формат часов. Внутренний `TimePickerSelect` раскрывает список через [FixWindow](./fix-window.md). [useTimeSelection.ts:83](../../lib/time-picker/composables/useTimeSelection.ts#L83) изменяет только нужный сегмент.

## 3. How it works

Панель читает дату в заданном часовом поясе. После смены часов, минут, секунд или миллисекунд она собирает новый момент. Если новое начало позже конца, конец перемещается к началу. При обратном пересечении сдвигается начало. Пустая модель показывает исходное время текущего дня после mount, без автоматического emit.

## 4. Quick Start

```vue
<script setup lang="ts">
import { ref } from "vue"
import TimePicker from "fishtvue/time-picker"
import type { CalendarRange } from "fishtvue/date-picker"

const time = ref<Date | CalendarRange | null>(null)
</script>

<template>
  <TimePicker v-model="time" hour-cycle="24" :time-rules="{ minutes: { interval: 15 } }" />
</template>
```

## 5. Props

| Prop | Значение |
| --- | --- |
| `modelValue` | Одна дата, пара `{ start, end }` или `null` |
| `referenceDate` | Опорная дата при пустой модели. `null` блокирует ввод, если доступной даты нет. Без prop используется текущий день |
| `selection` | `single` по умолчанию или `range` |
| `precision` | `hour`, `minute` по умолчанию, `second`, `millisecond` |
| `hourCycle` | `12` с AM/PM, `24` либо `locale` по умолчанию |
| `locale`, `timezone` | Язык форматирования и часовой пояс IANA |
| `timeRules` | `"auto"`, объект правил либо пара объектов для начала и конца |
| `timeHeader`, `disabled`, `required` | Показ заголовка, блокировка, запрет очистки |

Для `hours`, `minutes`, `seconds`, `milliseconds` доступны фиксированное число, список чисел, `{ min, max, interval }` или предикат `(value, date) => boolean`. Ближайшее допустимое значение рассчитывается при действии пользователя. Внешнее значение отображается без округления. Несоответствие отмечается сообщением и `aria-invalid` у недопустимого сегмента. Если после применения отдельных правил начало позже конца, компонент не отправляет новую пару. При переходе DST [списки часов и минут](../../lib/time-picker/composables/useTimeSelection.ts#L53) пропускают отсутствующее локальное время. `"auto"` устанавливает скрытые разряды начала на минимум, конца — на максимум.

## 6. Events / Emits + v-model contract

`update:modelValue` возвращает новый `Date`, `CalendarRange` или `null`. Изменения props сами по себе не вызывают emit.

## 7. Slots

`timeHeader({ date, index })` заменяет строку с иконкой часов, подписью и датой в выбранном часовом поясе. Индекс 0 обозначает единственную дату или начало, 1 — конец. `footer({ value, clear, now })` добавляет действия снизу.

## 8. Exposed methods

`componentTimePicker`, `focus()`, `setTime(value)`, `setNow()`, `clear()`.

## 9. Examples

```vue
<TimePicker v-model="shift" selection="range" precision="second"
  :time-rules="[{ hours: { min: 8, max: 12 } }, { hours: [17, 18, 19] }]">
  <template #footer="{ clear }"><button type="button" @click="clear">Очистить</button></template>
</TimePicker>
```

## 10. Configuration & Customization

`componentsOptions.TimePicker` задаёт defaults. `class` и `classes.root` применяются к корню. Точки оформления включают `header`, `control`, `hours`, `minutes`, `seconds`, `milliseconds`, `period`, `separator`, `option` и `animation`.

## 11. Form integration & validation

Для поля в Form используй `Calendar` с `type="time"`. Список без допустимых значений блокируется.

## 12. Accessibility & Security

Кнопки `combobox` указывают на `listbox`, активный пункт задаётся через `aria-activedescendant`. В закрытом списке ↑ увеличивает и ↓ уменьшает значение. В открытом стрелки перемещают курсор. Home/End переходят к краям. Enter и Space подтверждают выбор, Escape и Tab закрывают список.

## 13. TypeScript

[TimePicker.d.ts:15](../../lib/time-picker/TimePicker.d.ts#L15) задаёт `TimePickerProps`. [CalendarTypes.d.ts:88](../../lib/date-picker/CalendarTypes.d.ts#L88) задаёт `TimeRule` и `TimeRules`.

## 14. Compatibility & Stability

Точечный импорт `fishtvue/time-picker`, именованный `TimePicker` из `fishtvue` и Nuxt auto-import.

## 15. Testing recipes

`pnpm test -- lib/time-picker/TimePicker.test.ts` проверяет клавиатуру, мышь, обе границы, точность, очистку и глобальные настройки.

## 16. Troubleshooting / FAQ

При 12-часовом формате переключение периода доступно, когда в другой половине суток есть допустимый час. Выбирается ближайший к соответствующему часу. Для работы исключительно с абсолютными часами используй `hour-cycle="24"`.

## 17. Related

[DatePicker](./date-picker.md) · [Calendar](./calendar.md) · [calendarHandler](../utilities/calendarHandler.md)

## 18. Known issues & limitations

Нет множественного выбора независимых времён. Несуществующее местное время при переходе на летнее время не вызывает изменения модели.
