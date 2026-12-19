<script setup lang="ts">
  import { computed, ref } from "vue"
  import Input, { type InputExpose } from "fishtvue/input"
  import Button from "fishtvue/button"
  import TestSection from "./TestSection.vue"
  import PropControls from "./PropControls.vue"
  import { formatValue, groups, type Scenario, type Value } from "@playground/testing/input"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const field = ref<InputExpose>()
  const revision = ref(0)
  const resetCount = ref(0)
  const settings = ref({ ...props.scenario.initial })
  const before = ref("от")
  const after = ref("₽")
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      before.value !== "от" ||
      after.value !== "₽"
  )
  const password = computed(() => settings.value.type === "password")
  function reset() {
    settings.value = { ...props.scenario.initial }
    before.value = "от"
    after.value = "₽"
    resetCount.value++
    revision.value++
  }
  function changeValue(value: Value) {
    settings.value.modelValue = value
    if (props.scenario.id === "register") settings.value.invalid = false
  }
  function validate() {
    if (props.scenario.id !== "register") return
    const value = String(settings.value.modelValue ?? "")
    settings.value.invalid = value ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : !!settings.value.required
  }
  function caption(value: Value) {
    if (value === "") return '""'
    if (typeof value !== "string") return formatValue(value)
    if (!value.trim()) return "Пробелы"
    if (value.length > 28) return "Длинный текст"
    return value === "0" ? '"0"' : value
  }
</script>
<template>
  <TestSection
    :eager="eager"
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :changed="changed"
    @reset="reset"
    @recreate="revision++">
    <Input ref="field" :key="revision" v-bind="settings" v-on="{ 'update:modelValue': changeValue, blur: validate }">
      <template v-if="scenario.id === 'slots' && before" #before
        ><span class="px-2 text-sm">{{ before }}</span></template
      >
      <template v-if="scenario.id === 'slots' && after" #after
        ><span class="px-2 text-sm">{{ after }}</span></template
      >
    </Input>
    <template #result>
      <div class="flex gap-2 items-baseline">
        <span class="text-slate-500 dark:text-neutral-400">v-model</span>
        <code class="min-w-0 break-all max-h-24 overflow-auto text-emerald-800 dark:text-emerald-300">{{
          password && settings.modelValue ? "••••••" : formatValue(settings.modelValue)
        }}</code>
        <span class="ml-auto text-slate-500 dark:text-neutral-400">{{
          settings.modelValue === null ? "null" : typeof settings.modelValue
        }}</span>
      </div>
      <div v-if="settings.maskInput || scenario.id === 'custom'" class="mt-2 flex gap-2">
        <span class="text-slate-500 dark:text-neutral-400">В поле</span>
        <code class="break-all">{{ password ? "••••••" : formatValue(field?.modelValue) }}</code>
      </div>
      <div v-if="scenario.keys.includes('autocomplete')" class="mt-2 break-all">
        <span class="text-slate-500 dark:text-neutral-400">autocomplete </span>{{ field?.autocomplete }}
      </div>
    </template>
    <template #samples>
      <Button
        v-for="value in scenario.samples"
        :key="formatValue(value)"
        variant="outline"
        size="xs"
        v-on="{ click: () => changeValue(value) }"
        >{{ caption(value) }}</Button
      >
    </template>
    <template #controls>
      <div :key="resetCount" class="grid gap-3 min-w-0">
        <template v-if="scenario.id === 'custom'">
          <details
            v-for="(keys, name) in groups"
            :key="name"
            :open="name === 'Значение и тип'"
            class="border-b border-neutral-200 dark:border-neutral-700 pb-3">
            <summary class="cursor-pointer text-sm font-medium">{{ name }}</summary>
            <div class="mt-4 grid gap-3">
              <PropControls v-model="settings" :keys="keys" :initial="scenario.initial" />
            </div>
          </details>
        </template>
        <PropControls v-else v-model="settings" :keys="scenario.keys" :initial="scenario.initial" />
        <template v-if="scenario.id === 'slots'">
          <Input v-model="before" label="Slot before" />
          <Input v-model="after" label="Slot after" />
        </template>
        <Button
          size="sm"
          variant="ghost"
          class="justify-self-start text-emerald-700 dark:text-emerald-400"
          :disabled="settings.disabled"
          v-on="{ click: () => field?.focus() }"
          >Фокус на поле</Button
        >
      </div>
    </template>
  </TestSection>
</template>
