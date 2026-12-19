# FishtVue · Nuxt 4 + SSR

Из корня репозитория выполните команды

```bash
pnpm install --frozen-lockfile
pnpm playgrounds:install
pnpm sandbox-nuxt:compare
```

- `pnpm sandbox-nuxt:dev` запускает [локальные исходники](http://localhost:3000) с HMR.
- `pnpm sandbox-nuxt:dev:npm` запускает [установленный пакет](http://localhost:3001).
- `pnpm sandbox-nuxt:compare` запускает оба режима. Нажмите индикатор версии, чтобы открыть тот же пример на соседнем порту.
- `pnpm test:e2e:all --grep Button` проверяет Button во всех четырёх окружениях.

[Настройка, сборка, обновление версии и E2E](../Documentation/playgrounds.md)

Пример Calendar включает выбор даты, диапазона, нескольких дней и времени. Для проверки DatePicker и TimePicker до публикации новой версии установленный пакет собирается из локального `dist/`.
