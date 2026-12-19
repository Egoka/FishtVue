<script setup lang="ts">
  import { computed, ref, shallowRef } from "vue"
  import Calendar, { type CalendarExpose, type CalendarProps } from "fishtvue/calendar"
  import Button from "fishtvue/button"
  import TestSection from "./TestSection.vue"
  import CalendarSettings from "./CalendarSettings.vue"
  import { formatDateModel, groups, type Scenario } from "@playground/testing/calendar"

  const { scenario, eager } = defineProps<{ scenario: Scenario; eager: boolean }>()
  const field = ref<CalendarExpose>()
  const revision = ref(0)
  const resetCount = ref(0)
  const settings = shallowRef<CalendarProps>({ ...scenario.initial })
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(scenario.initial))
  const model = computed(() => formatDateModel(settings.value.modelValue))
  const visible = computed(() => {
    const value = field.value?.visibleDate
    return typeof value === "string" ? value : [value?.start, value?.end].filter(Boolean).join(" → ")
  })

  function reset() {
    settings.value = { ...scenario.initial }
    revision.value++
    resetCount.value++
  }
  function changeValue(value: CalendarProps["modelValue"]) {
    settings.value = { ...settings.value, modelValue: value }
  }
  function open() {
    const trigger = field.value?.datePickerLink
    if (trigger) {
      const bounds = trigger.getBoundingClientRect()
      if (bounds.top < 150 || bounds.bottom > window.innerHeight) {
        trigger.scrollIntoView({ block: "center", behavior: "instant" })
      }
      trigger.focus({ preventScroll: true })
    }
    field.value?.openCalendar()
  }
  function close() {
    field.value?.closeCalendar()
  }
</script>

<template>
  <TestSection
    class="calendar-scenario"
    :id="scenario.id"
    :eager="eager"
    :title="scenario.title"
    :description="scenario.description"
    :changed="changed"
    @reset="reset"
    @recreate="revision++">
    <Calendar ref="field" :key="revision" v-bind="settings" v-on="{ 'update:modelValue': changeValue }">
      <template v-if="scenario.id === 'footer'" #footerPicker>
        <div class="flex flex-wrap gap-1 border-t border-slate-200 p-2 dark:border-neutral-700">
          <Button size="xs" variant="ghost" v-on="{ click: () => changeValue(new Date()) }">Сегодня</Button>
          <Button size="xs" variant="ghost" v-on="{ click: () => field?.clearDataPicker() }">Очистить</Button>
          <Button size="xs" v-on="{ click: close }">Готово</Button>
        </div>
      </template>
    </Calendar>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-2">
        <dt class="text-slate-500 dark:text-neutral-400">v-model</dt>
        <dd class="min-w-0">
          <code class="break-all text-emerald-800 dark:text-emerald-300">{{ model.text }}</code>
          <span class="ml-2 text-slate-500 dark:text-neutral-400">{{ model.type }}</span>
        </dd>
        <dt class="text-slate-500 dark:text-neutral-400">В поле</dt>
        <dd class="min-w-0 break-words">{{ visible || "—" }}</dd>
        <dt class="text-slate-500 dark:text-neutral-400">Окно</dt>
        <dd>{{ field?.isOpenPicker ? "Открыто" : "Закрыто" }}</dd>
      </dl>
    </template>
    <template #samples>
      <Button
        v-for="sample in scenario.samples"
        :key="sample.label"
        variant="outline"
        size="xs"
        v-on="{ click: () => changeValue(sample.value) }"
        >{{ sample.label }}</Button
      >
    </template>
    <template #controls>
      <div :key="resetCount" class="grid gap-3 min-w-0">
        <template v-if="scenario.id === 'custom'">
          <details
            v-for="(keys, name) in groups"
            :key="name"
            :open="name === 'Значение и календарь'"
            class="border-b border-neutral-200 dark:border-neutral-700 pb-3">
            <summary class="cursor-pointer text-sm font-medium">{{ name }}</summary>
            <div class="mt-4"><CalendarSettings v-model="settings" :initial="scenario.initial" :keys="keys" /></div>
          </details>
        </template>
        <CalendarSettings
          v-else
          v-model="settings"
          :initial="scenario.initial"
          :keys="scenario.keys"
          :picker-keys="scenario.pickerKeys" />
        <Button
          size="sm"
          variant="ghost"
          class="justify-self-start text-emerald-700 dark:text-emerald-400"
          :disabled="settings.disabled"
          v-on="{ click: field?.isOpenPicker ? close : open }">
          {{ field?.isOpenPicker ? "Закрыть календарь" : "Открыть календарь" }}
        </Button>
      </div>
    </template>
  </TestSection>
</template>

<style scoped>
  .calendar-scenario :deep([data-calendar-picker]) {
    min-inline-size: 0;
    max-inline-size: calc(100vw - 2rem);
    overflow-x: auto;
  }
</style>
