---
title: Label
summary: props 1.0 (2026-09-14) — `label`/`required`/`labelMode`/`animated`, `class` = корень `<label data-label>`, текст — `classes.text`. Label с пятью режимами (dynamic/static/offset*/vanishing/none), required-маркером, нативной for-связкой с input, default-слотом для кастомного контента и prop `animated` (mount-tick gate против «переезда» позиции). §10.3 — вертикальные смещения через CSS custom properties (2026-09-05).
updated: 2026-12-18
stability: stable
since: 0.2.11
---

# Label

## 1. Overview

`Label` — текстовая метка для form-controls. Корневой узел — нативный `<label>`, что позволяет связать метку с input через `for-id` (WCAG 2.1 SC 1.3.1). Поддерживает пять режимов поведения относительно фокуса связанного `<input>`/`<select>`/`<textarea>`: `dynamic` (плавающий), `offsetDynamic`, `offsetStatic`, `static` (фиксированный), `vanishing`, `none`. Управляется через `peer-focus:` Tailwind-стили — должен находиться рядом с `peer`-элементом.

Stability: `stable`.

Source: [Source](../../lib/label/Label.vue), [Label.d.ts](../../lib/label/Label.d.ts), [Label.test.ts](../../lib/label/Label.test.ts).

## 2. How it's organized

```
lib/label/
├── Label.vue           # SFC, 77 строк
├── Label.d.ts          # LabelProps, LabelSlots, LabelEmits=null, LabelExpose, LabelOption
├── Label.test.ts       # audit-driven coverage (a11y, typing, slot, motion-safe, unstyled)
└── package.json
```

Зависимости: только базовый [Component class](../architecture/component-class.md). Внешних — нет.

## 3. How it works

- **Lifecycle:** автоматическая инжекция стилей через `Component.__hooks()` (`onServerPrefetch + vueOnMounted -> initStyle`). SFC не дублирует вызов — см. [dev-patterns §2](../dev-patterns.md) decision row 1.
- **Поток данных:** props + `Label.getOptions()` → computed `mode`/`type`/`translateX`/`maxWidth` → `classBase` (через `Label.setStyle`) и `classContent`. Resolve: `props ?? options ?? Label.componentsStyle() ?? "outlined"`.
- **Стили:** transform-классы зависят от `type`. Для `dynamic`: `peer-focus:-translate-y-[var(--fv-label-translate-y,60px)] peer-focus:translate-x-[calc(16px*var(--fv-label-dir,1))] -translate-y-[var(--fv-label-translate-y-rest,28px)]`. Вертикальные смещения параметризованы CSS-переменными (§10.3), горизонтальные умножаются на `--fv-label-dir` — множитель направления письма (`1` в LTR, `-1` в RTL). Required-маркер `*` через `after:content-['*'] after:ms-0.5` — логический отступ, чтобы звёздочка вставала слева в RTL.
- **For-id association:** при заданном `forId` корневой `<label>` получает нативный `for="<id>"` ([Label.vue:99](../../lib/label/Label.vue#L99)) — браузер автоматически связывает label и input, click фокусирует input, screen-reader озвучивает связку.
- **Конфиг:** `componentsOptions.Label` ключи — `mode`, `labelMode`, `translateX`, `maxWidth`, `class`, `classes` (слияние `class`/`classes` с per-instance — по ключу).
- **Локализация:** не использует.
- **SSR:** SSR-safe (Component.__hooks регистрирует `onServerPrefetch`).
- **Animation:** `motion-safe:transition-all motion-safe:duration-200` ([Label.vue:51](../../lib/label/Label.vue#L51)) — анимации отключаются при `prefers-reduced-motion: reduce`.

## 4. Quick Start

```vue
<script setup lang="ts">
import Label from "fishtvue/label"
</script>

<template>
  <div class="relative">
    <input id="email-input" class="peer ..." />
    <Label for-id="email-input" label="Email" label-mode="dynamic" />
  </div>
</template>
```

`<Label>` должен быть siblings с `peer`-элементом для срабатывания `peer-focus:` стилей. `for-id` должен совпадать с `id` целевого input для нативной a11y-связки.

## 5. Props

`LabelProps` ([Label.d.ts:25-98](../../lib/label/Label.d.ts#L25-L98)):

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Текст метки (используется как fallback default-слота). Единое имя с `InputLayout.label`/`Switch.label`. |
| `required` | `boolean` | `false` (prop `undefined`) | Показывает `*` после текста (логический отступ `after:ms-0.5`). |
| `labelMode` | `LabelMode` | `"dynamic"` | Поведение метки: `"offsetDynamic" \| "offsetStatic" \| "dynamic" \| "static" \| "vanishing" \| "none"`. Единое имя с `InputLayout.labelMode`/`Form.labelMode`. |
| `mode` | `StyleMode` (`"filled" \| "outlined" \| "underlined"`) | `"outlined"` (или из `Label.componentsStyle()`) | Связь с input-mode. |
| `translateX` | `number \| string` | `0` | Горизонтальный сдвиг. `number` → `${n}px`; строка передаётся as-is (`"1rem"`, `"50%"`, `"var(--x)"`). |
| `maxWidth` | `number \| string` | `0` | Макс. ширина. `number` → `${n - 38}px`; строка оборачивается в `calc(<value> - 38px)` (`"100%"`, `"5rem"`, `var()`). |
| `id` | `string` | — | ID корневого label для ссылок через `aria-labelledby`. |
| `forId` | `string` | — | `id` целевого form-control. Устанавливает нативный `for` атрибут — клик на label фокусирует input, screen-reader озвучивает связку (WCAG 2.1 SC 1.3.1). |
| `class` | `StyleClass` | — | Классы корня `<label data-label>` (контейнер с позиционированием). |
| `classes` | `ClassesMap<LabelClassKey>` | — | Карта классов внутренних элементов, см. §5.1. `root` ≡ `class`. |
| `animated` | `boolean` | `true` (prop `undefined`) | Включает CSS-transition позиционирования метки; default резолвится в компоненте (dev-patterns §2 F). `InputLayout` передаёт сюда mount-tick (`isTick`): `false` на первом кадре — floating-label сразу рисуется в нужной позиции без «переезда» из исходной точки, `true` после mount — переход при focus / изменении value анимируется. |

### 5.1 Classes keys

`LabelClassKey` ([Label.d.ts:20](../../lib/label/Label.d.ts#L20)). Element-ключи аддитивны: база → `componentsOptions.Label.classes.<key>` → `props.classes.<key>` (twMerge, потребитель побеждает).

| Key    | Element (`data-*`)          | Kind    | Default |
| ------ | --------------------------- | ------- | ------- |
| `root` | `<label data-label>`        | element | —       |
| `text` | `<span data-label-text>`    | element | —       |

## 6. Events / Emits + v-model contract

`LabelEmits = null` ([Label.d.ts:91](../../lib/label/Label.d.ts#L91)). v-model contract — не применимо.

## 7. Slots

`LabelSlots` ([Label.d.ts:83-89](../../lib/label/Label.d.ts#L83-L89)):

| Slot | Bindings | Description |
|---|---|---|
| `default` | — | Контент метки. Если не передан — используется `label` prop. Полезно для вставки `<strong>`, иконок, или другой inline-разметки. |

```vue
<Label for-id="email-input" label="Email"><strong>Email</strong> *</Label>
```

## 8. Exposed methods

`LabelExpose` ([Label.d.ts:116-141](../../lib/label/Label.d.ts#L116-L141)):

| Name | Type | Description |
|---|---|---|
| `mode` | `NonNullable<LabelProps["mode"]>` | Текущий mode. |
| `labelMode` | `NonNullable<LabelProps["labelMode"]>` | Текущий labelMode. |
| `classBase` | `string` | Финальный класс корня `<label data-label>` (база + `class`/`classes.root`). |
| `classContent` | `string` | Финальный класс текста `<span data-label-text>` (база + `classes.text`). |

```ts
const labelRef = useTemplateRef<InstanceType<typeof Label>>("lbl")
labelRef.value?.labelMode
```

## 9. Examples

### 9.1 Dynamic floating label с for-связкой

```vue
<template>
  <div class="relative">
    <input id="email" class="peer focus:outline-none border-b" placeholder=" " />
    <Label for-id="email" label="Email" label-mode="dynamic" required />
  </div>
</template>
```

Click на label фокусирует input, screen-reader озвучивает «Email, edit text».

### 9.2 Static label с глобальной конфигурацией

```ts
app.use(FishtVue, {
  componentsOptions: {
    Label: { type: "static", mode: "filled", maxWidth: 200 }
  }
})
```

### 9.3 Vanishing — скрывается при фокусе

```vue
<Label label="Search..." label-mode="vanishing" />
```

### 9.4 Custom-разметка через default-слот

```vue
<Label for-id="amount">
  <Icons type="CurrencyDollar" /> <strong>Сумма</strong>
</Label>
```

### 9.5 Responsive maxWidth с CSS unit

```vue
<Label for-id="comment" label="Комментарий" max-width="100%" translate-x="1rem" />
```

`max-width` рендерится как `calc(100% - 38px)`, `--fv-translate-x: 1rem` — масштабируется с font-size.

### 9.6 С привязкой к Pinia store

Label не имеет state — статичен. Биндинг к store на стороне родителя:

```vue
<script setup lang="ts">
import { useFormStore } from "@/stores/form"
const store = useFormStore()
</script>

<template>
  <div class="relative">
    <input id="email" class="peer" v-model="store.email" />
    <Label for-id="email" :label="store.emailLabel" :required="store.isEmailRequired" />
  </div>
</template>
```

## 10. Configuration & Customization

### 10.1 Global

`LabelOption = Pick<LabelProps, "labelMode" | "mode" | "translateX" | "maxWidth" | "class" | "classes">` ([Label.d.ts:142](../../lib/label/Label.d.ts#L142)). `class`/`classes` сливаются с per-instance по ключу (dev-patterns §2 C).

### 10.2 Per-instance

Любое поле — через props.

### 10.3 Theming

- Цвет текста по умолчанию — `text-surface-400 dark:text-surface-500` ([Label.vue:57](../../lib/label/Label.vue#L57)) — semantic-token (Issue 11 / B10, resolved 2026-07-04; ранее хардкоднутый `gray-*`). Required-маркер — `text-red-500 dark:text-red-800` ([Label.vue:44](../../lib/label/Label.vue#L44)).
- `surface` — семантический design-token (см. [theme.md §3.1](../architecture/theme.md)), default = точная копия `gray`-шкалы — переход не меняет визуал, но подключает цвет к theme-token indirection.

#### Вертикальные смещения (2026-09-05)

Позиция «плавающей» метки задаётся тремя CSS custom properties, а не литералами в px. Переопредели любую на предке — Label пересчитается без правки JS:

| Переменная                      | Default | Где применяется                           |
| ------------------------------- | ------- | ----------------------------------------- |
| `--fv-label-translate-y`        | `60px`  | `dynamic` (в фокусе), `static`            |
| `--fv-label-translate-y-offset` | `48px`  | `offsetDynamic` (в фокусе), `offsetStatic` |
| `--fv-label-translate-y-rest`   | `28px`  | покоящееся положение, `vanishing`, `none` |

```css
/* Метка при увеличенном шрифте поля */
.my-form {
  --fv-label-translate-y: 68px;
  --fv-label-translate-y-rest: 32px;
}
```

Значения по умолчанию совпадают с прежними литералами, поэтому апгрейд ничего не сдвигает. Горизонтальные `translate-x-*` пока литеральны — их параметризация относится к RTL-задаче ([issues/label.md](../issues/label.md) Issue 9).

### 10.4 CSS layer override

Root класс — `fv fishtvue-label`. Override как обычно (см. [01-getting-started §10.4](../01-getting-started.md#104-css-layer-override)).

### 10.5 `unstyled: true`

Глобальный `app.use(FishtVue, { unstyled: true })` — `Label.setStyle()` возвращает пустую строку, классы Tailwind не применяются. Inline `:style` (translate / max-width) остаются для геометрии — Label остаётся функциональным `<label for>`.

## 11. Form integration & validation

Label не валидируется. Связь с input — нативная через `for-id` (если задан) + визуальная через `peer`-классы Tailwind.

Visual `*`-маркер для `required` — чисто косметический, без a11y-связки; на input самостоятельно ставь `aria-required="true"` (или используй InputLayout, который это делает).

## 12. Accessibility & Security

### A11y

- **Семантика:** Корневой узел — нативный `<label data-label>` ([Label.vue:99](../../lib/label/Label.vue#L99)). При заданном `for-id` атрибут `for` устанавливается и работает нативная браузерная связка: click на label фокусирует input, screen-reader озвучивает «{title}, edit text» при focus на input.
- **Внутри InputLayout `for-id` проставляется автоматически** ([InputLayout.vue](../../lib/inputlayout/InputLayout.vue) генерит стабильный id через `useId()` и передаёт `:for-id` + `:id` метке) — все form-controls (Input/Textarea/Select/Calendar/TextEditor) получают связь без ручной настройки. Standalone-Label вне InputLayout требует явного `for-id`. См. [inputlayout.md Issue 10](../issues/inputlayout.md).
- **Required-индикатор:** `*` через CSS `after:content-['*']` — не озвучивается screen-reader'ом. Добавь `aria-required="true"` на input самостоятельно или используй InputLayout-обёртку.
- **Focus management:** не применимо — сам Label не focusable.
- **Reduced motion:** анимации помечены `motion-safe:` ([Label.vue:51](../../lib/label/Label.vue#L51)) — отключаются при `prefers-reduced-motion: reduce`.

### Security

- Чистый шаблон, без `v-html` / innerHTML. Default-slot контент рендерится Vue compiler-safe.

## 13. TypeScript

```ts
import type { LabelProps, LabelMode, LabelSlots, LabelExpose } from "fishtvue/label"
import Label from "fishtvue/label"
import { useTemplateRef } from "vue"

const lbl = useTemplateRef<InstanceType<typeof Label>>("lbl")
```

## 14. Compatibility & Stability

- **Vue:** `^3.5.x`.
- **Stability flag:** `stable` — audit-driven coverage (a11y, typing, slot, motion-safe, unstyled, mode/type variants).
- **Breaking changes (1.0.0, props 1.0 — 2026-09-14):** `title` → `label`, `isRequired` → `required`, `type` → `labelMode`, `animate` → `animated`; `classBody` → `class` (корень `<label>`), прежний `class` (текст) → `classes.text`. Старые имена падают fallthrough-атрибутами на корень и ничего не меняют. Expose `type` → `labelMode`. Миграция — [migration-guide.md](../migration-guide.md). Ранее: type `translateX`/`maxWidth` расширен с `number` до `number | string` — backwards-compatible.
- **Deprecations:** нет.

## 15. Testing recipes

```ts
import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import FishtVue from "fishtvue/config"
import Label from "fishtvue/label/Label.vue"

describe("Label", () => {
  it("renders label", () => {
    const wrapper = mount(Label, { props: { label: "Hello" } })
    expect(wrapper.text()).toContain("Hello")
  })

  it("emits native for-attribute when forId is provided", () => {
    const wrapper = mount(Label, { props: { forId: "x", label: "X" } })
    expect(wrapper.find("label").attributes("for")).toBe("x")
  })
})
```

Реальные тесты — [Label.test.ts](../../lib/label/Label.test.ts) (a11y, typing, slot, motion-safe, unstyled, mode/type variants).

## 16. Troubleshooting / FAQ

| Проблема | Причина | Решение |
|---|---|---|
| Label не двигается на focus у соседнего input | input не имеет класса `peer`. | Добавь `class="peer"` на input. |
| `*`-маркер не отображается | `required` не передан или передан `undefined`. | `required` / `:required="true"`. |
| Click на label не фокусирует input | `for-id` не задан или не совпадает с `id` input. | Передай `<Label :for-id="inputId">` с совпадающим `id` на input. |
| `maxWidth` не работает в percentage | Передан `number` — формула `n - 38px`. | Передавай строку: `max-width="100%"` → `calc(100% - 38px)`. |
| Label перекрывает input в dynamic-режиме | По дефолту labels translate `-y-7` от base. Нужно соответствие input padding. | Используй [InputLayout](./input-layout.md) — он задаёт корректный layout. |

## 17. Related

- [Input](./input.md), [Select](./select.md), [Calendar](./calendar.md), [Switch](./switch.md), [TextEditor](./text-editor.md) — потребители label.
- [InputLayout](./input-layout.md) — оборачивает Label + input + сообщения об ошибках. Auto-passthrough `for-id` от input в Label — Wave 3.x (см. [issues/inputlayout.md](../issues/inputlayout.md)).

## 18. Known issues & limitations

### TODO / FIXME / HACK / XXX

На момент ревизии (2026-05-11) комментариев `TODO/FIXME/HACK/XXX` в [Label.vue](../../lib/label/Label.vue) и [Label.d.ts](../../lib/label/Label.d.ts) не зафиксировано.

### Incomplete or stubbed behavior

- ~~Cross-cutting packaging (`sideEffects`, `exports` map)~~ ✅ закрыт волной 2 (см. [issues/button.md](../issues/button.md) Issues 8, 9).
- ~~CSS custom properties для px-смещений~~ ✅ resolved 2026-09-05 — см. §10.3 «Вертикальные смещения».
- RTL — `translate-x-4` / `after:ml-0.5` ([Label.vue:61](../../lib/label/Label.vue#L61)) буквальны; logical properties — отдельная RTL-волна, см. [issues/label.md Issue 9](../issues/label.md).

### Skipped tests

Нет.

### API inconsistencies

- ~~`LabelExpose.classBase` соответствует `LabelProps.classBody` — поля переименованы при exposing.~~ ✅ 2026-09-14: `classBody` снят, `class` = корень, `classBase` — его итоговый класс.

### Behavioral caveats

- `peer-focus:` стили требуют, чтобы Label был sibling после `peer`-элемента в DOM.
- Если input оборачивается в дополнительный контейнер — `peer` теряет связь с label. Используй `peer/group`-класс для именованных peer'ов.
- Required-маркер цвет (`text-red-500`) не зависит от темы — для customisation override через `props.class`.
- `for-id` указывает на `id` целевого input — на стороне потребителя нужно гарантировать уникальность id (например, через `useId()` Vue 3.5+).
- **RTL (2026-09-06).** Направление вынесено в множитель `--fv-label-dir`: `1` в LTR, `-1` в RTL (переключается классом `rtl:[--fv-label-dir:-1]`). Горизонтальные смещения записаны как `translate-x-[calc(16px*var(--fv-label-dir,1))]`, поэтому в RTL лейбл уезжает к началу строки, а не к её концу. Величины не изменились — в LTR рендер прежний. Звёздочка обязательного поля использует логический `after:ms-0.5`.
- **Классы `peer-focus:translate-x-*` не действуют.** Горизонтальный сдвиг типов `dynamic` / `offsetDynamic` / `offsetStatic` / `static` управляется **только** prop'ом `translateX` (по умолчанию `0`): компонент пишет `--fv-translate-x` инлайн-стилем, а инлайн побеждает класс. Это не изменено намеренно — «оживление» классов сдвинуло бы каждый динамический лейбл при фокусе, то есть изменило бы внешний вид без запроса. Нужен сдвиг — задавай `translateX`.

### Bug report format

См. [01-getting-started §18](../01-getting-started.md#18-known-issues--limitations).
