<script setup lang="ts">
  import { computed, ref, shallowRef } from "vue"
  import Select, { SelectGroup, SelectItem, type SelectExpose, type SelectProps } from "fishtvue/select"
  import Button from "fishtvue/button"
  import Switch from "fishtvue/switch"
  import PropControls from "./PropControls.vue"
  import TestSection from "./TestSection.vue"
  import { groups, makeOptions, selectionText, type Scenario } from "@playground/testing/select"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const field = ref<SelectExpose>()
  const revision = ref(0)
  const resetCount = ref(0)
  const settings = shallowRef<SelectProps>({ ...props.scenario.initial })
  const custom = ref(true)
  const showSlots = computed(() => props.scenario.id === "slots" && custom.value)
  const selected = computed(() => selectionText(field.value?.visibleValue ?? [], field.value?.valueSelect))
  const model = computed(() => settings.value.modelValue)
  const modelType = computed(() =>
    Array.isArray(model.value) ? "array" : model.value === null ? "null" : typeof model.value
  )
  const changed = computed(
    () => !custom.value || JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial)
  )
  const counts = [0, 100, 101, 1000]

  function reset() {
    settings.value = { ...props.scenario.initial }
    custom.value = true
    revision.value++
    resetCount.value++
  }
  function changeValue(value: SelectProps["modelValue"]) {
    settings.value = { ...settings.value, modelValue: value }
  }
  const bindings = computed(() =>
    props.scenario.id === "delivery"
      ? {
          ...settings.value,
          invalid: !!settings.value.required && model.value == null
        }
      : settings.value
  )
  function showList() {
    field.value?.selectBody?.focus()
    field.value?.openSelect()
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :eager="eager"
    :title="scenario.title"
    :description="scenario.description"
    :changed="changed"
    @reset="reset"
    @recreate="revision++">
    <Select ref="field" :key="revision" v-bind="bindings" v-on="{ 'update:modelValue': changeValue }">
      <template v-if="scenario.id === 'compound'" #default>
        <SelectGroup title="Центр">
          <SelectItem :value="1" label="Москва" />
          <SelectItem :value="2" label="Тула · недоступно" disabled />
        </SelectGroup>
        <SelectGroup title="Юг">
          <SelectItem :value="3" label="Сочи" />
          <SelectItem :value="4" label="Краснодар" />
        </SelectGroup>
      </template>
      <template v-if="showSlots" #item="{ item }">
        <span class="mr-3 font-mono text-xs text-emerald-700 dark:text-emerald-300">№ {{ item.id }}</span
        >{{ item.value }}
      </template>
      <template v-if="showSlots" #values="{ selected: city }">
        <span class="mx-1 rounded bg-emerald-100 px-2 text-sm text-emerald-900">{{ city.value }}</span>
      </template>
      <template v-if="showSlots" #empty="{ query, emptyText }">
        <p class="p-3 text-sm">
          {{ emptyText }} <span v-if="query">для «{{ query }}»</span>
        </p>
      </template>
    </Select>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-2">
        <dt class="text-slate-500 dark:text-neutral-400">v-model</dt>
        <dd class="flex min-w-0 justify-between gap-2">
          <code class="break-all max-h-24 overflow-auto text-emerald-800 dark:text-emerald-300">{{
            JSON.stringify(model) ?? "undefined"
          }}</code>
          <span class="text-slate-500 dark:text-neutral-400">{{ modelType }}</span>
        </dd>
        <dt class="text-slate-500 dark:text-neutral-400">Выбрано</dt>
        <dd class="max-h-24 overflow-auto break-words">{{ selected }}</dd>
        <template v-if="field?.isOpenList || scenario.id === 'large'">
          <dt class="text-slate-500 dark:text-neutral-400">В списке</dt>
          <dd>{{ field?.dataList.length }} из {{ field?.dataSelect.length }}</dd>
        </template>
      </dl>
    </template>
    <template #samples>
      <Button
        v-for="value in scenario.samples"
        :key="JSON.stringify(value) ?? 'undefined'"
        variant="outline"
        size="xs"
        v-on="{ click: () => changeValue(value) }"
        >{{ JSON.stringify(value) ?? "undefined" }}</Button
      >
    </template>
    <template #controls>
      <div :key="resetCount" class="grid gap-3 min-w-0">
        <template v-if="scenario.id === 'large'">
          <span class="text-xs">Количество вариантов</span>
          <div class="flex gap-1 flex-wrap">
            <Button
              v-for="count in counts"
              :key="count"
              size="xs"
              :variant="field?.dataSelect.length === count ? 'primary' : 'outline'"
              v-on="{ click: () => (settings = { ...settings, options: makeOptions(count) }) }"
              >{{ count }}</Button
            >
          </div>
        </template>
        <Switch
          v-if="scenario.id === 'slots'"
          v-model="custom"
          label="Свои шаблоны"
          switchingType="switch"
          mode="none" />
        <template v-if="scenario.id === 'custom'">
          <details
            v-for="(keys, name) in groups"
            :key="name"
            :open="name === 'Данные и выбор'"
            class="border-b border-neutral-200 dark:border-neutral-700 pb-3">
            <summary class="cursor-pointer text-sm font-medium">{{ name }}</summary>
            <div class="mt-4 grid gap-3">
              <PropControls select v-model="settings" :keys="keys" :initial="scenario.initial" />
            </div>
          </details>
        </template>
        <PropControls v-else select v-model="settings" :keys="scenario.keys" :initial="scenario.initial" />
        <Button
          size="sm"
          variant="ghost"
          class="justify-self-start text-emerald-700 dark:text-emerald-400"
          :disabled="settings.disabled"
          v-on="{ click: showList }"
          >Открыть список</Button
        >
      </div>
    </template>
  </TestSection>
</template>
