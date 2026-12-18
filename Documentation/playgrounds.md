---
title: Playgrounds (sandbox & sandbox-nuxt)
summary: Назначение и workflow двух песочниц для экспериментов и regression-репро.
updated: 2026-12-18
---

# Playgrounds (sandbox & sandbox-nuxt)

## 1. Purpose

Два пакета в монорепе — `sandbox` и `sandbox-nuxt` — это **чёрные ящики для экспериментов**: ручная проверка нового компонента, воспроизведение багов, изоляция проблемы перед написанием регрессионного теста.

Они **НЕ являются источником паттернов** для библиотеки и **НЕ копируются в документацию** в качестве примеров. Канон — только [lib/](../lib). Внутренняя документация в [Documentation/](.) использует только fenced code blocks с компилируемыми против реального публичного API сниппетами.

## 2. When to use which

- **`sandbox`** ([sandbox/](../sandbox)) — Vite + Vue 3, TypeScript, без SSR. Единственный потребитель в репозитории, который собирается против живой `lib/` (alias `fishtvue` → `../lib`), поэтому он же и проверяет публичный API на вменяемость. Подходит для:
  - Быстрой пробы новой идеи.
  - Проверки UX-сценария на реальном компоненте.
  - Воспроизведения SPA-бага.

  `pnpm sandbox:build` = `vue-tsc --noEmit` + `vite build`, и типовая проверка идёт со **`strictTemplates`** ([sandbox/tsconfig.json](../sandbox/tsconfig.json)): незнакомый проп в шаблоне — ошибка, а не молчаливый fallthrough-атрибут. Без этого песочница отстаёт от API незаметно — ровно так она и пропустила восемь волн редизайна props 1.0.0.

  Проверка сужена до файлов песочницы обёрткой [scripts/typecheck.mjs](../sandbox/scripts/typecheck.mjs): SFC библиотеки попадают в программу TypeScript (импорт идёт raw-путём `fishtvue/{name}/{Name}.vue` — конвенция репозитория, `{name}.mjs` существует только в `dist/`), и `strictTemplates` начинает проверять ещё и их шаблоны. Это отдельный долг `lib/`, к песочнице отношения не имеющий.
- **`sandbox-nuxt`** ([sandbox-nuxt/](../sandbox-nuxt)) — Nuxt 4 проект. Подходит для:
  - Проверки интеграции с Nuxt — auto-import, layers, server routes, SSR.
  - Тестирования модуля `fishtvue/module` и плагина `fishtvue/plugins/nuxt`.
  - Воспроизведения SSR/hydration-багов.

Проверка tarball на Nuxt 3 и 4 описана в [тестовых сценариях модуля](./architecture/nuxt-module.md#15-testing-recipes).

## 3. How to run

```bash
# Vite-песочница
pnpm sandbox:dev

# Nuxt 4 песочница на Node 24.15+
cd sandbox-nuxt
pnpm install --frozen-lockfile
pnpm dev
```

`sandbox` подхватывает изменения в `lib/` через Vite alias. `sandbox-nuxt` и `docs` используют опубликованный FishtVue 1.x из собственных lockfile. PR workflow собирает оба Nuxt-приложения на Node 24 и pnpm, указанном в их `package.json`. Для сайта при установке выполняется разрешённый install-скрипт `better-sqlite3`. [PR workflow](../.github/workflows/pull_request.yml)

## 4. Workflow

1. Создай файл в `sandbox/src/components/` (или `sandbox-nuxt/components/` для Nuxt). Имя — короткое, описательное.
2. Импортируй компонент из `fishtvue/{name}` (точечный импорт). Не из barrel `fishtvue` — для tree-shake-проверки в Nuxt.
3. Воспроизведи сценарий. Минимизируй до 30-50 строк.
4. Если нашёл проблему — пиши **регрессионный тест** в `lib/{name}/{Name}.test.ts` (Vitest 4 + `@vue/test-utils`).
5. **Не коммить** experiment-код в качестве документационного примера. Demo для публичного сайта живут в `/docs/components/demo/` (Nuxt Content) — отдельный workflow, не часть `Documentation/`.

## 5. Caveats

- `sandbox-nuxt` использует Nuxt 4 — поведение auto-import и layers может отличаться от:
  - публичного сайта `docs/` (Nuxt 3),
  - Nuxt 3 проекта пользователя.
- Публичные demo могут требовать обновления после изменения API FishtVue. Проверка Nuxt build подтверждает сборку и prerender маршрутов.
- README'ы внутри песочниц минимальны — этот документ единственный источник истины об их назначении.

## 6. Known issues

На момент ревизии (2026-05-09) известных проблем нет.

Если найдёшь sandbox-bug, влияющий на воспроизведение, заведи issue на [github.com/Egoka/FishtVue/issues](https://github.com/Egoka/FishtVue/issues) с минимальным repro и тегом `sandbox`.
