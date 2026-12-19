---
title: utils/calendarHandler
summary: Преобразование календарных дат, часовых поясов, масок и ограничений времени.
updated: 2026-12-18
stability: beta
since: unreleased
---

# utils/calendarHandler

## 1. Overview

Набор функций без Vue и DOM для трёх компонентов календаря. Для строк используются уже подключённый date-fns и [dateHandler](./dateHandler.md), для часовых поясов и подписей — Intl.

## 2. How it's organized

[calendarHandler.ts:79](../../lib/utils/calendarHandler.ts#L79) разбирает вход, [calendarHandler.ts:169](../../lib/utils/calendarHandler.ts#L169) форматирует вывод. Набор типов модели находится в [CalendarTypes.d.ts:9](../../lib/date-picker/CalendarTypes.d.ts#L9).

## 3. How it works

`wallTime(date, zone)` помещает локальные компоненты даты в UTC-поля временного объекта. Сдвиг календарного дня выполняется на этой шкале. [instant():58](../../lib/utils/calendarHandler.ts#L58) проверяет смещения до и после перехода DST и возвращает реальный момент. Если два момента равноправны, он сохраняет смещение предыдущего значения, иначе берёт первый.

## 4. Quick Start

```ts
import { readDate, formatCalendarDate } from "fishtvue/utils/calendarHandler"

const d = readDate("2024-02-29", "Europe/Moscow")
if (d) console.log(formatCalendarDate(d, "DD.MM.YYYY", "ru", "Europe/Moscow"))
```

## 5. Props

Props отсутствуют. Все параметры передаются аргументами функций.

## 6. Events / Emits + v-model contract

Emit отсутствуют. Функции возвращают значения и не изменяют входные Date.

## 7. Slots

Slots отсутствуют у utility-модуля.

## 8. Exposed methods

| Функции | Назначение |
| --- | --- |
| `readDate`, `normalizeSelection`, `ordered`, `dateList` | Date, timestamp в мс, ISO, строка по маске или `{ year, month, day, hours?, minutes?, seconds?, milliseconds? }`. Месяцы от 1 до 12 |
| `formatter`, `validZone`, `wallTime`, `instant`, `midnight`, `dateKey` | Кэш Intl, проверка зоны и преобразование дат |
| `hour12`, `formatCalendarDate` | Выбор часового цикла и вывод по маске |
| `timeParts`, `unitValues`, `timeRule`, `applyTime` | Разбор времени, допустимые значения и округление |
| `mergeOptions` | Перенос заданных значений props поверх defaults с сохранением false и 0 |

## 9. Examples

```ts
import { normalizeSelection } from "fishtvue/utils/calendarHandler"

const days = normalizeSelection(["2026-12-12", "2026-12-11", "2026-12-12"], "multiple", "UTC")
// Два Date в порядке 11, 12 декабря.
```

## 10. Configuration & Customization

Маски вывода поддерживают год `YYYY YY`, месяц `M MM MMM MMMM`, число `D DD Do`, день недели `d dd W WW WWW WWWW`, время `H HH h hh m mm s ss S SS SSS A a`, смещение и имя зоны `ZZ ZZZ ZZZZ`, локальную дату `L`. Текст в квадратных скобках выводится буквально.

## 11. Form integration & validation

Невалидная одиночная дата или неполный диапазон возвращают null. В массиве некорректные элементы отбрасываются.

## 12. Accessibility & Security

Модуль возвращает строки без генерации HTML. Для подсказок используй экранируемую интерполяцию Vue.

## 13. TypeScript

`CalendarInputValue` описывает вход, `CalendarValue` — нормализованную модель. Типы экспортируются из `fishtvue/date-picker`.

## 14. Compatibility & Stability

Среда должна поддерживать Intl с выбранным часовым поясом. При отсутствии `timezone` используется локальное время процесса.

## 15. Testing recipes

`pnpm test -- lib/utils/calendarHandler.test.ts` проверяет DST, маски, зоны, границы, timestamp 0 и сортировку.

## 16. Troubleshooting / FAQ

Если полночь смещена на соседнюю дату при выводе через `toISOString()`, сравни даты в одном часовом поясе. ISO с явным смещением описывает момент, строка `YYYY-MM-DD` — день в выбранной зоне.

## 17. Related

[Calendar](../components/calendar.md) · [DatePicker](../components/date-picker.md) · [TimePicker](../components/time-picker.md)

## 18. Known issues & limitations

Разбор текстовых названий месяцев по маске использует русскую и английскую локали date-fns. Произвольные маски вывода не гарантируют обратный разбор. При неверном имени зоны используется локальная зона с предупреждением.
