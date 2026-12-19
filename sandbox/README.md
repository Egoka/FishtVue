# FishtVue · Vue 3 + Vite

Из корня репозитория выполните команды

```bash
pnpm install --frozen-lockfile
pnpm playgrounds:install
pnpm sandbox:compare
```

- `pnpm sandbox:dev` запускает [локальные исходники](http://localhost:5173) с HMR.
- `pnpm sandbox:dev:npm` запускает [установленный пакет](http://localhost:5174).
- `pnpm sandbox:compare` запускает оба режима. Нажмите индикатор версии, чтобы открыть тот же пример на соседнем порту.
- `pnpm test:e2e:all --grep Button` проверяет Button во всех четырёх окружениях.

[Настройка, сборка, обновление версии и E2E](../Documentation/playgrounds.md)

Пример Calendar включает выбор даты, диапазона, нескольких дней и времени. Для проверки DatePicker и TimePicker до публикации новой версии установленный пакет собирается из локального `dist/`.
