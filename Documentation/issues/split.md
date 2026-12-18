---
title: Issues — Split
summary: Аудит Split. Закрыто 2026-06-06 — Issue 1 (body.classList → drag overlay), 2 (coverage 60→85% / 39→72% branch, 7→32 теста), 3 (dup initStyle снят Wave 2.3 + per-component sideEffects + unstyled regression), 4 (aria-orientation + aria-controls; role/valuenow уже были), 5 (keyboard resize), 6 (localStorage persistence реализована, isClient-guarded), 8 (touch уже через Pointer Events + motion-safe). Закрыто 2026-06-13 — A4-5 (inherited root exports map, Wave 2.1), F31 (RTL: dir-aware resize-математика + keyboard, без логических классов — Split не имеет физических left/right offset'ов), G34 (root-ref expose `resizableGroup` + `focus()`), B10 (resize-handle: forced-colors:outline + grip через preset-aware theme-* токен). Закрыто 2026-06-14 — follow-up к Issue 1: overlay (cursor-*-resize) залипал при release указателя вне компонента → drag завершается window-safety-net (`pointerup`/`pointercancel`) + идемпотентный `stopResizePanel`. Закрыто 2026-07-02 — Issue 11 (focus-ring разделителя: несуществующий shadcn-токен `ring-ring` → `ring-theme-600/700`). Закрыто 2026-07-05 — B10 residual: последняя структурная divider-линия (`bg-gray-200 dark:bg-gray-800`) мигрирована на `surface-*` (Wave 9, второй заход). Закрыто 2026-09-27 — Issue 12 (C15: hydration style mismatch у `flex` панелей — initial sizes теперь считаются в setup на сервере и на клиенте; pixels без контейнера — flex-grow fallback вместо отрицательного basis). Матрица 0/0/0/0. Numbered-issues и вся B10-часть для Split закрыты; файл остаётся active — историческая B10-заметка ниже уточнена (см. Issue 10).
updated: 2026-12-18
audit-checklist: 60-point + Configuration support + Dual-API gap
source: lib/split/
related-doc: ../components/split.md
stability: stable
---

# Issues — Split

## Сводка

| Severity | Count | Categories |
| -------- | ----- | ---------- |
| critical | 0     | —          |
| high     | 0     | —          |
| medium   | 0     | —          |
| low      | 0     | —          |

> Все numbered + matrix-категории закрыты (matrix `0/0/0/0`). B10 для Split закрыт полностью 2026-07-05 (resize-handle accent — 2026-06-13, структурная divider-линия — 2026-07-05, см. [scope note в Issue 10](#issue-10-b10--resize-handle-цвета-hardcode--tokens)) — это не значит, что библиотечная **Wave 9** миграция завершена целиком: Split был одним из 8 «residual»-компонентов второго захода, централизованный трекинг остальных — в [issues/README.md](./README.md). Файл остаётся в `active/` как исторический cross-cutting-трекер, зеркало [pagination.md](./pagination.md)/[form.md](./form.md)/[table.md](./table.md).

## ~~Issue 1: Мутация `document.body.classList` — global side-effect~~ ✅ resolved 2026-06-06

- **Категория:** C13 (утечка структуры)
- **Severity:** ~~high~~
- **Где (было):** Split.vue `startResizePanel` / `stopResizePanel` / `watch(activeCursorPanel)`
- **Resolution:** курсор во время drag задаётся overlay-элементом `<div data-split-drag-overlay :class="classDragOverlay">` ([Split.vue:104-106](../../lib/split/Split.vue#L104-L106), [Split.vue:779](../../lib/split/Split.vue#L779)). Все три мутации `document.body.classList` и `watch(activeCursorPanel)` удалены. `classDragOverlay` (`fixed inset-0 z-[9999]` + `getStyleCursor(activeCursorPanel)`) реактивен и рендерится только при `isStartResize` → несколько Split на странице не конфликтуют, нет global state. Покрыто тестами «Issue 1 — drag overlay» (overlay появляется/исчезает + `document.body.classList` без `cursor-*`).

### ~~Follow-up: overlay залипал при release вне компонента~~ ✅ resolved 2026-06-14

- **Severity:** ~~high~~ (regression от overlay-подхода выше)
- **Где (было):** Split.vue `stopResizePanel` висел исключительно на separator `@pointerup`/`@pointercancel`.
- **Что найдено:** overlay гасится только когда `isStartResize → false` (это делает `stopResizePanel`). Если указатель уводили **за пределы компонента** и отпускали там, событие на separator не приходило (pointer capture не всегда доставляет `pointerup` обратно на handle — например при overlay поверх или non-HTMLElement target), `stopResizePanel` не вызывался → overlay `fixed inset-0` с `cursor-*-resize` залипал и блокировал весь сайт.
- **Resolution:** на `startResizePanel` ставятся window-листенеры `pointerup`/`pointercancel` (safety-net), которые завершают drag независимо от места release; снимаются на stop и на `onUnmounted` ([startResizePanel/stopResizePanel — Split.vue:649-682](../../lib/split/Split.vue#L649-L682), teardown в `onUnmounted` — [Split.vue:187-194](../../lib/split/Split.vue#L187-L194)). `stopResizePanel` сделан идемпотентным (`if (!isStartResize.value) return`) — двойной вызов (separator + window при release внутри) не дублирует `emit`/`persistSizes`. Заодно `$event?.pointerId` → `$event.pointerId != null` (`pointerId === 0` — валидный id touch/pen). Покрыто блоком тестов «drag teardown on pointerup outside the component» (window `pointerup`/`pointercancel` гасит overlay; нет повторного `stop-resize-panel` на посторонний window `pointerup`).

### Что найдено

```ts
document.body.classList.add(getStyleCursor(activeCursorPanel.value))
...
document.body.classList.remove(getStyleCursor(activeCursorPanel.value))
```

При drag-resize Split добавляет cursor-class к `document.body`. Это глобальное состояние:

- Конфликт с пользовательскими classes на body.
- При unmount во время active drag — class остаётся (resolved через onUnmounted? Нужно проверить ниже).
- Конфликт с другими Split-компонентами на странице (двух split-панелей одновременно — race condition).

### Что нужно сделать

1. Применять cursor-style к локальному overlay div (`<div class="split-drag-overlay" :class="cursor">`), не к body.
2. Overlay покрывает всю страницу via `position: fixed; inset: 0; z-index: 9999;` только во время drag.
3. Преимущества:
   - Нет global state мутации.
   - Множественные Split не конфликтуют.
   - Auto-cleanup при v-if/Teleport unmount.

### Acceptance criteria

- [x] `document.body.classList` не модифицируется Split. ✅
- [x] Two simultaneous Split с разной orientation работают без race (overlay локален для каждого instance). ✅

## ~~Issue 2: Coverage 60% statements / 39% branch — beta-stability~~ ✅ resolved 2026-06-06

- **Категория:** J46, K46
- **Severity:** ~~high~~
- **Где:** [Split.test.ts](../../lib/split/Split.test.ts) (7 → 32 tests)
- **Resolution:** `Split.vue` coverage **60.48 → 85.19%** statements / **39.15 → 71.77%** branch. Добавлены тесты на: pointer-drag flow, min/max constraints, pixel vs percent units (включая default-size без явного `size`), horizontal/vertical, hidden/disabled панели, persistence save/restore, keyboard resize, ARIA, overlay, unstyled, motion-safe. Геометро-зависимые ветви (`resizePanel` math, `updatePanels` pixel-recalc) покрыты через mock `getBoundingClientRect`/`offsetWidth` и mock `ResizeObserver`. Branch ≥ 70% → переход beta → stable.

### Что найдено (исторически)

```
lib/split: 60.48 / 39.15 / 72.41 / 64.25
```

Очень низкий branch coverage (39%). Основные ветви resize-логики, persistence, panels-API не покрыты.

## ~~Issue 3: SSR styles + sideEffects/exports map / unstyled~~ ✅ resolved 2026-06-13

См. [button.md Issue 1, 8, 9, 14](./button.md).

- ~~**C17 dup initStyle**~~ ✅ resolved 2026-06-06 — удалён ручной `Split.initStyle()` из `onMounted`; стиль инжектится только через `Component.__hooks()` (Wave 2.3, прогресс 13/22). Comment-marker канона — [Split.vue:171](../../lib/split/Split.vue#L171).
- ~~**A2 sideEffects**~~ ✅ resolved 2026-06-06 — `"sideEffects": false` в [lib/split/package.json](../../lib/split/package.json) (в SFC нет `<style>`; precedent — Separator). Wave 2.1 per-component.
- ~~**L53 unstyled**~~ ✅ resolved (cross-cutting Wave 3.1, [component/index.ts:138](../../lib/component/index.ts#L138)) — regression-тест «respects unstyled: true via Component.setStyle guard» в [Split.test.ts](../../lib/split/Split.test.ts).
- ~~**A4-5 exports map**~~ ✅ resolved 2026-06-11 (inherited, Wave 2.1) — корневая `exports`-карта генерируется build-step'ом [`buildRootExports()`](../../lib/rollup.config.js); субпуть `fishtvue/split` (`./split` → `split.mjs` + `Split.d.ts`) входит в strict-superset карты (per-component задачи нет). Контракт — [lib/package.test.ts](../../lib/package.test.ts). См. [button.md Issue 9](./button.md), [table.md Issue 5](./table.md).

## ~~Issue 4: ARIA role="separator" + aria-controls для resize handle~~ ✅ resolved 2026-06-06

- **Категория:** E29.1
- **Severity:** ~~medium~~
- **Где:** [Split.vue:721-737](../../lib/split/Split.vue#L721-L737)
- **Resolution:** `role="separator"`, `tabindex="0"`, `aria-valuenow`/`aria-valuemin`/`aria-valuemax` уже присутствовали; добавлены `:aria-orientation="direction"` и `:aria-controls="panelDomId(panel.name)"` (`panelDomId` через SSR-safe `useId()`, тот же `id` на `data-split-item` — [Split.vue:713](../../lib/split/Split.vue#L713)). `aria-valuenow` округляется (`Math.round`). Disabled-разделитель помечен `aria-disabled="true"` + `:aria-orientation` ([Split.vue:771-777](../../lib/split/Split.vue#L771-L777)). Покрыто блоком тестов «Issue 4 — ARIA on resize handle».

### Что найдено (исторически)

Resize handle уже имел `role="separator"`, `tabindex`, `aria-valuenow/min/max`, но без `aria-orientation` и `aria-controls`.

### Что нужно сделать

1. На resize handle:
   ```vue
   <div
     role="separator"
     :aria-orientation="direction"
     :aria-valuenow="panelSize"
     :aria-valuemin="minSize"
     :aria-valuemax="maxSize"
     :aria-controls="panelId"
     tabindex="0"
     @keydown.left="..."
     @keydown.right="..." />
   ```

## ~~Issue 5: Keyboard navigation (стрелки для resize) отсутствует~~ ✅ resolved 2026-06-06

- **Категория:** E29.2
- **Severity:** ~~medium~~
- **Где:** [onSeparatorKeydown — Split.vue:492](../../lib/split/Split.vue#L492), [keyboardResize — Split.vue:467](../../lib/split/Split.vue#L467), handle `@keydown` — [Split.vue:743](../../lib/split/Split.vue#L743)
- **Resolution:** на focused separator (`tabindex="0"`) добавлен `@keydown`. Direction-aware (как в Menu): horizontal — `ArrowRight`/`ArrowLeft`, vertical — `ArrowDown`/`ArrowUp`; шаг 10, с `Shift` — 50; `Home`/`End` — к минимуму/максимуму. `keyboardResize` переносит размер между смежными панелями с клампами min/max/0, эмитит `updated-panels` + `updated-size-panel` и вызывает `persistSizes()`. `preventDefault` на обрабатываемых клавишах. Покрыто блоком «Issue 5 — keyboard resize» (6 кейсов). Задокументировано в [components/split.md §12](../components/split.md).

### Что найдено (исторически)

Resize только через pointer drag. Keyboard-users не могли изменить размер панели.

### Что нужно сделать

1. На resize handle добавить tabindex и keydown handlers:
   ```ts
   function onKeydown(event: KeyboardEvent) {
     const step = event.shiftKey ? 50 : 10
     if (event.key === "ArrowRight") movePanel(step)
     if (event.key === "ArrowLeft") movePanel(-step)
   }
   ```
2. Документировать в [components/split.md](../components/split.md) §12 A11y.

## ~~Issue 6: Persistence — `localStorage` без SSR guard~~ ✅ resolved 2026-06-06

- **Категория:** C14 + persistence
- **Severity:** ~~medium~~
- **Где:** [storageKey/persistSizes/restoreSizes — Split.vue:435-464](../../lib/split/Split.vue#L435-L464)
- **Resolution:** аудит показал, что persistence вообще **не была реализована** — `autoSaveName` рендерился лишь как `:data-name`, а docs/JSDoc обещали `localStorage["fv-split-{key}"]` (documentation lie). Persistence реализована полностью и сразу SSR-safe: `persistSizes()` (запись `JSON.stringify(sizePanels)` на конец resize — pointer и keyboard) и `restoreSizes()` (чтение + парс + валидация `typeof v === "number" && v >= 0` + кламп по min/max, вызов в `onMounted` **до** `updatePanels`) обёрнуты в `isClient() && props.autoSaveName` + `try/catch`. На SSR — no-op. Повреждённые данные игнорируются. JSDoc `autoSaveName` обновлён ([Split.d.ts:112-118](../../lib/split/Split.d.ts#L112-L118)). Покрыто блоком «Issue 6 — localStorage persistence» (save / restore / clamp / no-autoSaveName / malformed).

### Что найдено (исторически)

`autoSaveName` присутствовал в `SplitProps`, но никакого `localStorage` в `lib/split` не было — feature отсутствовала, при этом документация её обещала.

## ~~Issue 7: RTL для horizontal direction~~ ✅ resolved 2026-06-13

- **Категория:** F31
- **Severity:** ~~medium~~
- **Где:** [isRtlHorizontal — Split.vue:425](../../lib/split/Split.vue#L425), [resizePanel — Split.vue:577-583](../../lib/split/Split.vue#L577-L583), [onSeparatorKeydown — Split.vue:492-498](../../lib/split/Split.vue#L492-L498)
- **Resolution:** у Split нет физических `left/right` / `pl/pr` / `ml/mr` offset'ов (после-псевдоэлемент центрируется `left-1/2 -translate-x-1/2` — симметрично; вертикальный вариант `inset-y-0` / full-width — тоже симметричны), поэтому логические-классы менять не пришлось — баг был только в **пиксельной resize-математике**. Введён `isRtlHorizontal()` ([Split.vue:425](../../lib/split/Split.vue#L425), `getComputedStyle(resizableGroup).direction === "rtl"`, client-only; зеркало [table.md Issue 11](./table.md)). В RTL: pointer-`addedDistance` считается от **левого** края панели (`panel.x - clientX` вместо `clientX - panel.x - width`), а стрелки инвертируются (`ArrowLeft` растит ведущую панель, `ArrowRight` ужимает); vertical не зависит от dir. Покрыто блоком тестов «F31 — RTL» (keyboard-инверсия + pointer-математика через mock `getComputedStyle`).

## Issue 8: prefers-reduced-motion / mobile touch

- **Категория:** E29.7, N57

- ~~**N57 touch**~~ ✅ resolved 2026-06-06 (уже было) — resize реализован через **Pointer Events** (`pointerdown/move/up/cancel/out` + `setPointerCapture` + window-safety-net на release вне компонента, [Split.vue:649-682](../../lib/split/Split.vue#L649-L682)), что покрывает mouse + touch + pen; `touch-none` на разделителе ([Split.vue:82](../../lib/split/Split.vue#L82)) предотвращает scroll-конфликт. Исходное утверждение «только mouse» было неверным. Покрыто существующим pointer-drag тестом.
- ~~**E29.7 reduced-motion**~~ ✅ resolved 2026-06-06 — `transition-all` корня → `motion-safe:transition-all` ([Split.vue:100](../../lib/split/Split.vue#L100)); `transition-opacity duration-500` иконки разделителя → `motion-safe:` ([Split.vue:91](../../lib/split/Split.vue#L91)). Regression-тест «wraps root transition in motion-safe:». Зеркалит [done/button.md Issue 10](./button.md).

## ~~Issue 9: G34 — root-ref expose~~ ✅ resolved 2026-06-13

- **Категория:** G34
- **Severity:** ~~medium~~
- **Где:** [focus — Split.vue:146-149](../../lib/split/Split.vue#L146-L149), [defineExpose — Split.vue:152](../../lib/split/Split.vue#L152), [SplitExpose.focus — Split.d.ts:282](../../lib/split/Split.d.ts#L282)
- **Resolution:** корневой DOM-узел уже экспонировался как `resizableGroup` (root `<div data-split>`); добавлен метод `focus()` — переводит фокус на первый resize handle (`[data-split-separator]`, `tabindex=0`), no-op на SSR / до mount. Зеркало Button `buttonRef`+`focus()` / Pagination `paginationRef`+`focus()` / Form `formElement`. Типизирован в `SplitExpose`. Покрыто тестом «G34 — exposes the root element and a focus() method».

## ~~Issue 10: B10 — resize-handle цвета (hardcode → tokens)~~ ✅ resolved 2026-06-13, divider-часть ✅ 2026-07-05

- **Категория:** B10
- **Severity:** ~~low~~
- **Где:** [separatorClass — Split.vue:78-87](../../lib/split/Split.vue#L78-L87), [grip-стили — Split.vue:128-142](../../lib/split/Split.vue#L128-L142), [icon — Split.vue:768](../../lib/split/Split.vue#L768)
- **Resolution (canon-safe, без правок theme-движка):** (1) **forced-colors** — `forced-colors:outline` на базовом классе разделителя ([Split.vue:81](../../lib/split/Split.vue#L81)) сохраняет его видимым в Windows high-contrast (где `bg-*` сбрасывается); зеркало [table.md Issue 12](./table.md) / [pagination.md Issue 8](./pagination.md). (2) **preset-aware токен** — грип-акцент (`classSeparatorStripStyle` / `classSeparatorIcon` / `classSeparatorHexagonStyle` + custom-icon) переведён с hardcode `bg-neutral-300 dark:bg-neutral-600` / `text-gray-500` на динамический `bg-theme-300 dark:bg-theme-700` / `text-theme-500` (`theme` — единственный preset-управляемый цвет через `var(--theme)`, см. [architecture/theme.md §10.3](../architecture/theme.md)). Покрыто блоком тестов «B10 — resize-handle colors».
- ~~**Структурная 1px-линия разделителя остаётся нейтральной (`bg-gray-200`) — это divider, не акцент.**~~ ✅ resolved 2026-07-05 — divider-линия мигрирована на именованный semantic-цвет `surface` (23-й named color в [primitive.ts](../../lib/theme/primitive.ts), по умолчанию точная копия `gray`-шкалы, включён в `ColorName` union — [Theme.d.ts:178](../../lib/theme/Theme.d.ts#L178)) с сохранением тех же числовых tone: `bg-gray-200 dark:bg-gray-800` → `bg-surface-200 dark:bg-surface-800` ([separatorClass — Split.vue:81](../../lib/split/Split.vue#L81), потребляется и на активном `[data-split-separator]`, и на `classSeparatorDisabled` — оба берут базовый `separatorClass`). Family rename, не value change: `surface` дефолтно равен `gray` 1-в-1, визуального отличия нет до кастомизации палитры через `updateSurfacePalette()`. Regression-тесты — [Split.test.ts](../../lib/split/Split.test.ts), describe «Theming — semantic surface tokens on the divider line, not hardcoded gray-* (B10)» (2 кейса: активный + disabled separator).
- **Примечание:** это был последний open B10-пункт для Split — resize-handle accent (theme-*, 2026-06-13) + структурный divider (surface-*, 2026-07-05) закрывают B10 полностью для этого компонента. Split входил в «residual»-batch из 8 компонентов (наряду с Pagination/Table/Switch/Badge/InputLayout/FixWindow/Dialog), ранее закрывших номерной B10 только через `forced-colors` + theme-accent и сознательно оставивших структурные нейтрали до этого захода — см. [theme.md Issue 1](./theme.md) / Wave 9 и централизованный трекинг в [issues/README.md](./README.md). Библиотечная Wave 9 **в целом не завершена** — миграция остальных residual-компонентов и отдельный Alert severity-color эпик вне scope этого файла.

## ~~Issue 11: `focus-visible:ring-ring` — несуществующий токен в focus-стиле разделителя~~ ✅ resolved 2026-07-02

- **Категория:** correctness (styling) / a11y
- **Severity:** ~~medium~~ → resolved
- **Где (was):** [separatorClass — Split.vue:85](../../lib/split/Split.vue#L85)

### Что найдено

`focus-visible:ring-ring` — copy-paste из shadcn-пресета (semantic-токен `ring`, которого в палитре FishtVue нет). Движок не генерировал для него валидного цвета: до fail-closed — мусорное правило `{ undefined }` в Split-теге, после (uno-engine.md Issue 1) — drop с dev-warn. Итог: keyboard-focus разделителя показывал ring **без цвета** (fallback `--fv-ring-color`), а не осмысленный акцент. Вскрыто sandbox-корпусным диффом волны 1 uno-движка.

### Что сделано

Замена на focus-идиому проекта ([Input.vue:171](../../lib/input/Input.vue#L171), [TextEditor.vue:175](../../lib/texteditor/TextEditor.vue#L175)): `focus-visible:ring-theme-600 dark:focus-visible:ring-theme-700` ([Split.vue:85](../../lib/split/Split.vue#L85)) — preset-aware `theme`-токен, согласован с B10-резолюцией (Issue 10). Regression-тест — [Split.test.ts](../../lib/split/Split.test.ts) («не использует несуществующий ring-ring»).

## ~~Issue 12: C15 — hydration style mismatch у `flex` панелей~~ ✅ resolved 2026-12-18

- **Категория:** C15 (hydration mismatch)
- **Severity:** ~~medium~~ → resolved (найден и закрыт в одном заходе, матрица не меняется)
- **Где:** [updatePanels — Split.vue:212-220](../../lib/split/Split.vue#L212-L220), [panelFlex — Split.vue:114-118](../../lib/split/Split.vue#L114-L118), вызов в setup — [Split.vue:175](../../lib/split/Split.vue#L175)

### Что найдено

Воспроизведено 2026-09-27 в Nuxt-приложении Altera (`fishtvue` 1.0.1, страницы admin/grants и subscriptions): Vue логировал `Hydration style mismatch … rendered on server: flex: 100 1 0px, expected on client: flex: 0 1 0px`. В setup стоял `if (!isClient()) updatePanels()`: `sizePanels` заполнялся в setup **только на сервере**, а на клиенте — только в `onMounted`. Первый client render при hydration видел пустой `sizePanels` и рендерил `flex: 0 1 0px` против серверного `flex: {size} 1 0px`. Для `units: "pixels"` было хуже: на сервере `getDefaultSize` брал ширину контейнера `0`, и панель без `size` получала отрицательный basis (`flex: 0 1 -75px`), а клиент ждал `flex: 0 1 undefinedpx`. Обход у потребителя — `<ClientOnly>` вокруг Split.

### Что сделано

- `updatePanels()` вызывается в setup безусловно — на сервере и на клиенте одинаково. Для `percentages` sizes зависят только от props (`panel.size`, иначе `getDefaultSize` от 100), поэтому результат детерминирован.
- `pixels` без контейнера (SSR / setup до mount): `updatePanels` больше не проваливается в percentages-ветку с шириной `0`. Берутся только явные `panel.size`; панели без размера остаются без значения, и `panelFlex` рендерит для них `flex: 1 1 0px` (делят остаток) — одинаково на обеих сторонах. Реальные px считаются в `onMounted`, как и раньше (`restoreSizes` → `updatePanels` → `ResizeObserver` без изменений).
- Inline-выражение `:style` в template вынесено в `panelFlex(panel)`.

Regression-тесты — [Split.test.ts](../../lib/split/Split.test.ts), describe «SSR hydration — первый client render совпадает с серверной разметкой» (6 кейсов): `renderToString` при заглушенном `window` → `createSSRApp().mount()` на серверной разметке → нет warn'ов `Hydration*` в `app.config.warnHandler`. Покрыты одна видимая панель (кейс Altera), default size, `autoSaveName` (восстановление после hydration), pixels с fallback, пересчёт px после mount, pixels с явными размерами. На теге `v1.0.2` без исправления падали 5 из 6 проверок. Этот тег вышел до включения SSR-фикса.

## Cross-cutting: Configuration support

| Настройка                 | Поддержано? | Комментарий                        |
| ------------------------- | ----------- | ---------------------------------- |
| `componentsOptions.Split` | ✅          | direction, panels, persistence     |
| `componentsStyle` global  | ❌          | Split не имеет mode-enum           |
| `unstyled: true`          | ✅          | Issue 3 — cross-cutting `Component.setStyle()` guard (Wave 3.1) |
| Theme tokens vs hardcode  | ✅          | B10 — грип через preset-aware `theme-*` + `forced-colors:outline` (2026-06-13); структурная divider-линия — `surface-*` (2026-07-05, Wave 9 residual, [theme.md Issue 1](./theme.md)) |
| `t()` для текста          | N/A         | контент через slot                 |

## Dual-API gap

Не применимо в strong форме. Slabo — `<Split><SplitPanel size="30">A</SplitPanel><SplitPanel>B</SplitPanel></Split>` имел бы смысл, но не critical (текущий schema-driven через `:panels` массив достаточно гибок).
