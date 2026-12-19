<script setup lang="ts">
  import JsonControl from "./JsonControl.vue"
  import { cities, strings, styles, popup, parseSelectJson } from "@playground/testing/select"

  defineProps<{ name: string; value: unknown }>()
  const emit = defineEmits<{ change: [value: unknown]; remove: [] }>()
  const examples: Record<string, Record<string, unknown>> = {
    options: { Города: cities, Строки: strings, Числа: [0, 1, 2], Пусто: [] },
    classes: { Подсветка: styles, "Без анимации": { animation: "", mark: "" } },
    fixWindowProps: { Снизу: popup, Сверху: { ...popup, position: "top-left" } }
  }
</script>

<template>
  <JsonControl
    :name="name"
    :value="value"
    :parse="(raw) => parseSelectJson(name, raw)"
    :examples="examples[name]"
    :compact="name === 'modelValue'"
    @change="emit('change', $event)"
    @remove="emit('remove')" />
</template>
