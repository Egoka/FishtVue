---
title: Песочницы Vue и Nuxt
summary: Переключение между lib/ и npm, параллельное сравнение и браузерные тесты.
updated: 2026-12-18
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
