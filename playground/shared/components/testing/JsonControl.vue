<script setup lang="ts">
  import { ref, watch } from "vue"
  import Textarea from "fishtvue/textarea"
  import Button from "fishtvue/button"

  const props = defineProps<{
    name: string
    value: unknown
    parse: (raw: string) => unknown
    examples?: Record<string, unknown>
    compact?: boolean
  }>()
  const emit = defineEmits<{ change: [value: unknown]; remove: [] }>()
  const error = ref("")
  const draft = ref("")
  function serialize(value: unknown) {
    return JSON.stringify(value, null, props.compact ? 0 : 2) ?? ""
  }
  watch(
    () => props.value,
    (value) => {
      // При ручном вводе сохраняем пробелы и позицию курсора, пока модель не поменялась извне.
      if (draft.value) {
        try {
          if (JSON.stringify(JSON.parse(draft.value)) === JSON.stringify(value)) return
        } catch {
          /* Внешний выбор заменяет незавершённый JSON. */
        }
      }
      error.value = ""
      draft.value = serialize(value)
    },
    { immediate: true }
  )
  function edit(raw: string) {
    draft.value = raw
    error.value = ""
    if (!raw.trim()) return emit("remove")
    try {
      emit("change", props.parse(raw))
    } catch (e) {
      error.value = e instanceof SyntaxError ? "Проверьте синтаксис JSON." : (e as Error).message
    }
  }
</script>

<template>
  <Textarea
    :label="name + ' · JSON'"
    :rows="compact ? 1 : 5"
    :model-value="draft"
    :classes="{ control: 'font-mono text-xs' }"
    v-on="{ 'update:modelValue': edit }" />
  <p v-if="error" role="alert" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ error }}</p>
  <div v-if="examples" class="flex flex-wrap mt-1">
    <Button
      v-for="(sample, title) in examples"
      :key="title"
      size="xs"
      variant="ghost"
      v-on="{ click: () => edit(serialize(sample)) }"
      >{{ title }}</Button
    >
  </div>
</template>
