---
title: Песочницы Vue и Nuxt
summary: Переключение между lib/ и npm, параллельное сравнение и браузерные тесты.
updated: 2026-12-19
---

# Песочницы Vue и Nuxt

## Первый запуск

Работайте из корня репозитория с Node 22.22.3+ или 24.15+ и pnpm 11.23.0. Для чистого checkout установите зависимости корня, затем обеих песочниц и Chromium.

```bash
pnpm install --frozen-lockfile
pnpm playgrounds:install
pnpm sandbox:compare
```

Если pnpm 11 сообщает об отключённых build scripts при установке корня, используйте локальный список `allowBuilds` из [CI](../.github/workflows/pull_request.yml). Для каждой песочницы свой список уже сохранён в репозитории. У приложений отдельные lockfile и `node_modules`.

## Выбор источника

| Окружение | Локальные исходники с HMR | Установленный пакет | Одновременный запуск |
|---|---|---|---|
| Vue 3 + Vite | `pnpm sandbox:dev` · [5173](http://localhost:5173) | `pnpm sandbox:dev:npm` · [5174](http://localhost:5174) | `pnpm sandbox:compare` |
| Nuxt 4 + SSR | `pnpm sandbox-nuxt:dev` · [3000](http://localhost:3000) | `pnpm sandbox-nuxt:dev:npm` · [3001](http://localhost:3001) | `pnpm sandbox-nuxt:compare` |

Нажмите индикатор **LOCAL** или **NPM** справа вверху, чтобы открыть тот же URL на соседнем порту. Сначала запустите обе версии. Например, сравните [локальный Dialog](http://localhost:5173/e2e/dialog) и [опубликованный Dialog](http://localhost:5174/e2e/dialog). Для остановки пары используйте Ctrl+C.

Для проверки типов, сборки и просмотра результата замените `dev` на `typecheck`, `build` или `preview`. Сохраняйте суффикс `:npm`, если он нужен. Например, `pnpm sandbox-nuxt:build:npm` и затем `pnpm sandbox-nuxt:preview:npm`. Корневая команда запуска передаёт `FISHTVUE_SOURCE=local|npm` дочернему процессу. При прямом запуске из папки приложения без переменной выбирается local.

Версия npm зафиксирована в lockfile. Для согласованного обновления запустите `pnpm fishtvue:update`, затем `pnpm test:e2e:all` и проверьте diff обоих lockfile. Команда обновления может перейти на следующий major. Сайт `docs` собирается отдельно на Nuxt 3 и FishtVue 1.0.2. CI проверяет обе Nuxt-сборки по их lockfile.

## Ручная проверка компонентов в Vite

Открой каталог на `/`. Клик по карточке или стрелке ведёт на `/components/{name}`. Элементы внутри демо работают независимо от ссылки. По ссылке в шапке можно вернуться к той же карточке.

На `/components/input`, `/components/select`, `/components/calendar`, `/components/switch`, `/components/textarea`, `/components/form`, `/components/button`, `/components/table`, `/components/pagination`, `/components/virtual-scroller`, `/components/accordion`, `/components/split`, `/components/separator`, `/components/dialog`, `/components/fix-window`, `/components/menu`, `/components/alert`, `/components/badge`, `/components/loading`, `/components/icons` и `/components/layout` сначала идут отдельные props, затем сочетания и свободная проверка. Поиск фильтрует оглавление по названиям и именам props. Ссылка вида `/components/input#cost` открывает нужный пример. Введённые данные в ссылку не попадают.

### Проверка Dialog

На `/components/dialog` откройте модалку кнопкой в сценарии и проверьте `update:modelValue`, Escape, закрытие по подложке, close button и scoped `closeDialog`. Для focus management откройте диалог повторно, проверьте `initialFocus`, циклический Tab/Shift+Tab и возврат фокуса к trigger. В группе Teleport сравните `body`, inline-render и выделенную DOM-цель. Именованный `background` slot позволяет заменить стандартное оформление подложки.

### Проверка Menu

На `/components/menu` проверьте каждый prop отдельно, затем сочетания для выбора, горизонтальной раскладки, only-icons и вложенного меню. JSON-редактор меняет группы, пункты, disabled-состояния, separator, fixWindowProps и классы. Переключатели включают scoped slots title, item, item-info и footer. Журнал показывает item-active, item-inactive и item-click.

- Сфокусируйте меню клавишей Tab. Используйте стрелки, Home и End для перемещения, Enter/Space для активации и Escape для закрытия подменю. Typeahead выбирает пункт по первой букве.
- В сценарии `#nested` откройте «Проекты» наведением или клавиатурой, перейдите к «Атласу» и проверьте недоступный пункт «Орбита». В `#icon-menu` подменю открывается кликом.
- В `#selection` включён prop selected. Проверяйте подсветку, значение выбранного пункта и item-click. Пустая группа скрывает корневой компонент.

### Проверка FixWindow

На `/components/fix-window` проверьте каждый prop отдельно, затем сочетания для hover-tooltip, контекстного меню у курсора, позиционирования у края, focus trap и прокручиваемой области. Выберите target и положение, наблюдайте flip/shift, CSS-координаты и ARIA-атрибуты. Журнал показывает `update:modelValue`, `open` и `close`. Default slot содержит фокусируемое поле и кнопки. Сравните inline и Teleport, вызовите `open()`, `close()`, `updatePosition()` и `focusFirst()`.

- Сравни значение и тип родительского `v-model` с текстом поля. Кнопки под примером задают значение со стороны родителя.
- Зелёная точка отмечает изменённую настройку. Крестик убирает prop. Для `classes` и `phoneFormats` можно подставить пример JSON. При ошибке остаётся последнее корректное значение.
- «Пересоздать» повторяет mount с текущими props. Так можно проверить `autoFocus` и повторное применение маски. «Сбросить» возвращает настройки одной секции к начальным, «Сбросить всё» сбрасывает всю страницу.
- В свободной секции раскрывай группы настроек для произвольных сочетаний. При прокрутке уже открытые примеры сохраняют состояние до ухода со страницы.

### Проверка Select

Сравните ключи в `v-model` и подписи в строке «Выбрано». В редакторе JSON число `2` и строка `"2"` различаются. Для множественного выбора задайте массив ключей, например `[1, 3]`. Пустой редактор убирает prop.

- В `#mapping` задайте `keySelect` и `valueSelect` для своих данных. Редактор `options` принимает строки, числа или объекты как минимум с двумя полями со строковыми или числовыми значениями. После замены данных сравните текущие подписи с результатом пересоздания.
- В `#compound` проверьте группы и недоступный пункт. Явный `options`, даже `[]`, имеет приоритет над группами.
- В `#large` переключайте число вариантов между 0, 100, 101 и 1000. Следите за числом результатов при поиске. В `#custom` можно совместить любое число настроек.
- Для `fixWindowProps` доступны `position`, `strategy`, `marginPx` и `translatePx`. Редактор `classes` принимает строки классов по ключам компонента.

### Проверка Calendar

Сравните тип и значение `v-model` с датой или диапазоном, показанным в поле. Внешнюю модель можно менять кнопками примеров и через JSON. Набор примеров использует фиксированные даты декабря 2026 года, чтобы границы и отключённые дни можно было воспроизвести.

- В `#bounds` задайте `minDate`, `maxDate` и `disabledDates`. Границы принимают строки `"YYYY-MM-DD"`, отключённые дни — массив таких строк.
- В `#booking` проверьте диапазон и несколько месяцев. В `#appointment` сравните отображаемое время с моделью при разных часовых поясах.
- В `#footer` проверьте выбор с подтверждением. В `#custom` можно совместить настройки поля, поддерживаемые редактором параметры picker и позиционирование окна.

### Проверка Split

Размеры панелей можно менять перетаскиванием разделителя или с клавиатуры. События resize и текущие размеры отображаются рядом с демо. У компонента нет `v-model`.

- В `#bounded-sidebar` и `#keyboard` проверьте `minSize`/`maxSize`, стрелки, Shift + стрелка, Home и End. Следите за `aria-valuenow`, `aria-valuemin`, `aria-valuemax` и `aria-controls`.
- В `#vertical-pixels` переключайте ориентацию и единицы. В `#hidden-panel` и `#disabled-panel` меняйте поля панелей в JSON. Ошибка редактора оставляет последнюю корректную конфигурацию.
- В `#persistence` поменяйте размер и перезагрузите страницу. Для удаления сохранённого значения используется отдельная кнопка. Не переиспользуйте имя этого сценария для собственных раскладок.
- Слоты панелей показывают текущий размер и объект panel, включая пользовательское поле `label`. `#custom` позволяет менять все props и сочетать их.

### Проверка Separator

На `/components/separator` доступны сценарии каждого prop, сочетания и свободная проверка. Переключайте orientation, contentPosition, gradient и depth, меняйте подпись default slot и пробуйте RTL-контекст. В preview показываются exposed нормализованные значения, `role="separator"`, `aria-orientation` и число декоративных сегментов. Emits и v-model у компонента отсутствуют.

### Проверка Switch

Страница `/components/switch` проверяет каждый prop отдельно, комбинации и прикладные сценарии. Переключайте `switchingType`, меняйте `modelValue`, сравнивайте события `change:modelValue`, настройте иконки и классы. Секция FormData показывает результат отправки нативной формы для обоих режимов.

### Проверка Textarea

Страница `/components/textarea` показывает отдельные props, сочетания и свободную проверку. Меняйте текст, лимит длины и число строк, наблюдайте `update:modelValue`, `update:invalid`, `change:modelValue` и focus/blur. В секции слотов можно проверить slot-props `invalid` и `focused`, а кнопка after slot вызывает `clear()`.

### Проверка Button

Страница `/components/button` проверяет 13 props по отдельности и в сочетаниях. Переключайте variant, color, size и rounded, проверьте icon-only доступное имя, loading/disabled, slots и polymorphic `as`. Счётчик фиксирует click и native `MouseEvent`; тестовая форма показывает submit/reset. Кнопки `focus()` и `blur()` вызывают exposed методы компонента.

### Проверка Form

Страница `/components/form` показывает отдельные Form props, сочетания и свободную схему. Меняйте секции и внешнюю модель в JSON, вводите значения в поля и наблюдайте `update:formFields`, список ошибок и payload события `submit`. Сравните `onSubmit`, `onChange` и `onInput`, проверьте обязательные поля и форму с Input, Textarea и Switch. Для безопасности браузерный submit перехватывается, при этом компонент проходит обычную валидацию и вызывает событие.

### Проверка Table

На `/components/table` проверяются все props по отдельности и сочетания для поиска, фильтрации, сортировки, страниц, группировки, итогов, редактирования, слотов и виртуализации. Редакторы строк, колонок и классов принимают JSON. События Table отображаются с числом вызовов и последним payload. `asyncData` использует локальную имитацию задержки без сетевых запросов.

### Проверка Pagination

На `/components/pagination` все 11 props проверяются отдельно и в сочетаниях. Кнопки переключают активную страницу, selector обновляет `v-model:page-size`, а таблица предпросмотра показывает записи соответствующего диапазона. Сценарии покрывают пустой набор, одну страницу, последнюю неполную страницу и многоточие в длинной навигации. `focus()` и `switchPage()` проверяются через exposed API.

### Проверка Virtual Scroller

На `/components/virtual-scroller` проверьте все props отдельно и сочетания для короткого и длинного списка, auto-размера, горизонтальной прокрутки, grid и lazy-load. Меняйте длину набора и overscan, сравнивайте DOM-окно и абсолютные индексы. Переключайте item/content/header/footer/loader slots, наблюдайте `scroll`, `scroll-index-change`, `lazy-load`. Кнопки вызывают `scrollToIndex()`, `scrollInView()`, `refresh()` и `getRenderedRange()`. Infinite scroll использует локальную имитацию догрузки без сетевых запросов.

### Проверка Accordion

На `/components/accordion` проверьте каждый prop отдельно, затем поведение exclusive и multiple, состояния с заранее раскрытыми секциями и пустой набор. Переключите schema items и compound `AccordionItem`, настройте title/item-subtitle/template slots, посмотрите `toggle` payload и `aria-expanded`/region-связи. Кнопки вызывают exposed `toggle()` и `focus()`, клавиатурные стрелки и Home/End перемещают фокус между заголовками.

### Проверка Alert

На `/components/alert` проверьте каждый prop, варианты оформления и сочетания для таймера, ручного закрытия, RTL и пустой видимости. Alert отображает `update:modelValue`, exposed `close()`, `role`/`aria-live` и scoped slots. Кнопка `openAlert` создаёт независимый toast, для которого можно выбрать позицию стека и Teleport-цель `body` или тестовый контейнер секции.

### Проверка Badge

На `/components/badge` проверьте варианты primary, secondary, outline и neutral, point-индикатор и close-кнопку. Клик по крестику и exposed `deleteBadge()` эмитят `close`, а удаление метки выполняет родитель. Переключайте составной default slot, RTL-контекст и классы `content`, `point` и `close`.

### Проверка Loading

На `/components/loading` проверьте каждый prop отдельно и сочетания для SVG- и Epic-анимаций, размера, цвета, длительности и классов корня. Переключатель ожидания управляет видимостью индикатора со стороны родителя, а размещение меняется между строкой и центрированным блоком. Контрол reduced motion эмулирует системную настройку для всей страницы. Проверяйте `role="status"`, `aria-live="polite"` и локализованную подпись.

### Проверка Icons

На `/components/icons` выберите иконку из локального Heroicons-набора или введите Iconify-имя. Проверьте outline/solid, размеры и цвет через `class`, `classes` и `style`, а также переход между декоративным и семантическим режимами через `label`. У Iconify `variant` не меняет стиль, для него используйте суффикс имени. Слотов, emits и v-model у компонента нет.

### Проверка Layout

Страница `/components/layout` сохраняет пример самостоятельного custom control и позволяет исследовать InputLayout по props. Проверьте outlined/filled/underlined и режимы label, required/invalid/help/loading/disabled/clearable, размеры и `offsetTop`. Scoped default slot показывает связь `id`/`labelledby`, before/after — ширины, измеряемые ResizeObserver, а help/messageInvalid/body позволяют попробовать дополнительные slots. `clear` фиксируется как событие, очистку модели выполняет host.

### Как добавить страницу

Добавь демо и его запись в реестр `sandbox/src/catalog.ts`. Маршрут и базовая страница появятся автоматически. Для расширенной проверки подключи собственный view в роутере по образцу Input. За оглавление и поиск отвечает `ScenarioPage`, за разметку примера — `TestSection`, за настройки — `PropControls`. Конфигурации лежат в `sandbox/src/testing/`. Для новой секции нужен уникальный стабильный `id`.

Проверяй изменения командой `pnpm sandbox:build`. Тесты конфигураций запускаются через `node --test sandbox/tests/*.test.mjs` на Node.js 24.

## Как устроены импорты

Используйте публичные пути в обоих режимах.

```ts
import Button from "fishtvue/button"
import Table, { Column } from "fishtvue/table"
import { openAlert } from "fishtvue/alert"
```

[Общий resolver](../scripts/playgrounds.mjs) сопоставляет точечные импорты с исходниками. Для compound-компонентов выбирается index.ts. В режиме npm Vite загружает пакет из приложения через exports. Проверка `pnpm test:playgrounds` ловит приватные пути в демо. Nuxt подключает [общую регистрацию](../lib/module/runtime.ts#L81) с локальным resolver или штатный `fishtvue/module` из npm.

Конфигурации используют один Vue runtime на приложение. У каждого режима отдельные Vite cache, каталог сборки и tsconfig. IDE по умолчанию использует локальные типы. Для сверки с пакетом запускайте `typecheck:npm`. При проверке приложений [обёртка vue-tsc](../scripts/typecheck-playground.mjs) отдельно считает диагностику из `../lib/` в local. Саму библиотеку проверяют корневые `pnpm typecheck` и `pnpm test`.

## E2E

| Команда | Проверки |
|---|---|
| `pnpm test:e2e` | Обе локальные песочницы |
| `pnpm test:e2e:npm` | Оба npm-приложения |
| `pnpm test:e2e:all` | Полная матрица |
| `pnpm test:e2e:vue` или `pnpm test:e2e:nuxt` | Одно локальное приложение |
| `pnpm test:e2e:all --grep Button` | Выбранный компонент во всех окружениях |
| `pnpm test:e2e:ui` или `pnpm test:e2e:report` | Интерактивный запуск или HTML-отчёт |

Playwright запускает собственные серверы на портах 15173, 15174, 13000 и 13001. В Chromium проверяются реальные запросы модуля config, источник на странице, действия пользователя и ошибки браузера. Для Nuxt дополнительно проверяются исходная разметка Button и Select, SSR-стили и hydration. В local любые сообщения о hydration mismatch приводят к падению теста. Для проверки обеих регрессий в Nuxt выполните `pnpm test:e2e:nuxt --grep 'Split|Select'`. На PR запускается local. В GitHub Actions для ручного запуска Run Tests можно выбрать local, npm или all.

### Холодный запуск Nuxt

При первом открытии страницы Nuxt Vite мог обнаружить новые импорты, пересобрать зависимости и вернуть `504 Outdated Optimize Dep` по старым URL. В режиме npm [Nuxt передаёт Vite](../sandbox-nuxt/nuxt.config.ts#L53-L72) сразу `fishtvue/config` и компоненты, которые есть и в локальном списке, и в `exports` установленного пакета. В тот же проход входят зависимости главной страницы и вложенные импорты Heroicons, date-fns и lodash-es. Это позволяет открывать демостраницу одновременно со страницами компонентов. В local Vite сканирует [lib/index.ts](../lib/index.ts#L1), чтобы найти зависимости исходников до открытия страницы и сохранить HMR компонентов.

Чтобы воспроизвести холодный запуск, остановите E2E-серверы и переместите `sandbox-nuxt/node_modules/.vite-e2e-npm` и `sandbox-nuxt/.nuxt/e2e-npm` во временный каталог, если они существуют. Запустите `pnpm test:e2e:npm --retries=0`. [Playwright отслеживает HTTP 504 и повторные загрузки документа](../e2e/components.spec.mjs#L235-L245). Проверка первого открытия заканчивается после mount, до действий пользователя.

### Production build Nuxt

Nuxt-песочница выделяет `Button` в отдельный чанк. `Loading` и `FixWindow` используются в других компонентах напрямую и остаются доступны через lazy import из `Button`. Фоновая анимация использует Canvas 2D и не добавляет p5i в клиентскую сборку. В local песочница и исходники `lib/` используют установленный в песочнице Iconify.

### Добавление компонента

При добавлении компонента в [barrel](../lib/index.ts#L1) добавьте сценарий в [спецификацию](../e2e/components.spec.mjs) и страницу в [общий набор примеров](../e2e/ComponentCase.vue). Адрес формируется из имени компонента в нижнем регистре, например `/e2e/virtualscroller`. До первой публикации добавьте имя в `unpublished` и разместите импорт новинки в отдельном локальном примере, чтобы сборка npm не зависела от него. Отсутствие ранее опубликованного компонента считается ошибкой.

## Known issues & limitations

- Выполняйте `pnpm sandbox-nuxt:typecheck` и `pnpm sandbox-nuxt:typecheck:npm` до или после E2E. Встроенный `nuxt prepare` перезаписывает сгенерированный `tsconfig.json`, из-за чего Vite может перезагрузить открытую страницу во время теста.
- Только для `nuxt-npm` с `fishtvue@1.0.2` Playwright отмечает как ожидаемый сбой известное расхождение `flex` у Split при hydration. Проверки изменения размеров и восстановления после перезагрузки обязательны. Для строгого прогона опубликованной версии выполните `FISHTVUE_STRICT_HYDRATION=1 pnpm test:e2e:npm --grep Split`.
- Local проверяет живой код. Содержимое публикации проверяйте после `pnpm lib:build` командой `pnpm exec vitest run lib/package.test.ts --coverage.enabled=false`.
- Песочницы предназначены для экспериментов. Источник соглашений библиотеки — [lib/](../lib/).
