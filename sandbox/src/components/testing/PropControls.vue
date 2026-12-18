<script setup lang="ts" generic="T extends object">
  import { reactive } from "vue"
  import Input from "fishtvue/input"
  import Textarea from "fishtvue/textarea"
  import Select from "fishtvue/select"
  import Switch from "fishtvue/switch"
  import Button from "fishtvue/button"
  import { booleans, choices, numbers, formats, styles, parseObjectProp } from "@/testing/input"
  import SelectJson from "./SelectJson.vue"

  type Key = Extract<keyof T, string>
  const switches: string[] = [...booleans, "searchable", "multiple", "badgeCloseButton"]
  const numeric: string[] = [...numbers, "maxVisible"]

  const props = defineProps<{ keys: Key[]; initial: T; select?: boolean }>()
  const state = defineModel<T>({ required: true })
  const drafts = reactive<Record<string, string>>({})
  const errors = reactive<Record<string, string>>({})

  function changed(key: Key) {
    return JSON.stringify(state.value[key]) !== JSON.stringify(props.initial[key])
  }

  function remove(key: Key) {
    const next = { ...state.value }
    delete next[key]
    state.value = next
    delete drafts[key]
    delete errors[key]
  }
  function update(key: Key, value: unknown) {
    delete errors[key]
    if (!props.select && (key === "classes" || key === "phoneFormats")) {
      drafts[key] = String(value)
      try {
        value = parseObjectProp(key as "classes" | "phoneFormats", drafts[key])
      } catch (error) {
        errors[key] = error instanceof SyntaxError ? "Проверьте синтаксис JSON." : (error as Error).message
        return
      }
    } else if (numeric.includes(key)) {
      if (value === "") return remove(key)
      const max = key === "offsetTop" || key === "maxVisible" ? 1000 : 100
      if (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > max) {
        errors[key] = "Введите целое число от 0 до " + max + "."
        return
      }
      value = Number(value)
    }
    state.value = { ...state.value, [key]: value }
  }
</script>
<template>
  <div v-for="key in keys" :key="key" class="min-w-0">
    <div class="relative flex items-center gap-1.5">
      <span v-if="changed(key)" class="absolute -left-3 size-2 rounded-full bg-emerald-500 shrink-0" title="Изменено"
        ><span class="sr-only">Изменено</span></span
      >
      <div class="flex-1 min-w-0">
        <SelectJson
          v-if="select && ['modelValue', 'options', 'fixWindowProps', 'classes'].includes(key)"
          :name="key"
          :value="state[key]"
          @change="update(key, $event)"
          @remove="remove(key)" />
        <Switch
          v-else-if="switches.includes(key)"
          :label="key"
          switchingType="switch"
          mode="none"
          :model-value="state[key] === true || (key === 'searchable' && state[key] === undefined)"
          v-on="{ 'update:modelValue': (value: unknown) => update(key, value) }" />
        <Select
          v-else-if="key in choices"
          :label="key"
          :options="choices[key as keyof typeof choices]"
          :searchable="false"
          :model-value="state[key] as string"
          :fix-window-props="{ strategy: 'fixed' }"
          v-on="{ 'update:modelValue': (value: unknown) => update(key, value) }" />
        <Textarea
          v-else-if="key === 'classes' || key === 'phoneFormats'"
          :label="key + ' · JSON'"
          :rows="4"
          :model-value="drafts[key] ?? JSON.stringify(state[key], null, 2)"
          :classes="{ control: 'font-mono text-xs' }"
          v-on="{ 'update:modelValue': (value: unknown) => update(key, value) }" />
        <Input
          v-else
          :label="key"
          :model-value="state[key] as string | number"
          :type="
            numeric.includes(key)
              ? 'number'
              : key === 'modelValue' && 'type' in state && state.type === 'password'
                ? 'password'
                : 'text'
          "
          v-on="{ 'update:modelValue': (value: unknown) => update(key, value) }" />
      </div>
      <button
        type="button"
        class="size-6 shrink-0 rounded text-slate-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 enabled:cursor-pointer"
        :title="'Убрать ' + key"
        :aria-label="'Убрать ' + key"
        :disabled="!(key in state) && !errors[key]"
        @click="remove(key)">
        <svg viewBox="0 0 16 16" class="size-4 mx-auto" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="m4 4 8 8m0-8-8 8" />
        </svg>
      </button>
    </div>
    <p v-if="errors[key]" role="alert" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ errors[key] }}</p>
    <Button
      v-if="!select && (key === 'classes' || key === 'phoneFormats')"
      size="xs"
      variant="ghost"
      v-on="{ click: () => update(key, JSON.stringify(key === 'classes' ? styles : formats, null, 2)) }">
      {{ key === "classes" ? "Пример классов" : "Формат +44" }}
    </Button>
  </div>
</template>
