<script setup lang="ts">
  import { computed, nextTick, ref, shallowRef } from "vue"
  import Pagination from "fishtvue/pagination"
  import type { PaginationExpose, PaginationProps } from "fishtvue/pagination"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseSelectProps, type Key, type Scenario } from "@playground/testing/pagination"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = shallowRef<PaginationProps>({ ...props.scenario.initial })
  const revision = ref(0)
  const paginationRef = ref<PaginationExpose>()
  const eventCounts = ref({ model: 0, pageSize: 0 })
  const lastEvent = ref("—")
  const focused = ref(false)
  const error = ref("")
  const selectPropsDraft = ref("")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const pageSizeOptions = Array.from({ length: 7 }, (_, index) => String(index + 5))
  const sampleTotal = 1200
  const records = Array.from({ length: sampleTotal }, (_, index) => ({
    id: index + 1,
    name: `Запись ${String(index + 1).padStart(3, "0")}`,
    category: ["Документация", "Компоненты", "Примеры", "Тесты"][index % 4]
  }))
  const firstItem = computed(() => Math.max(0, ((settings.value.modelValue ?? 1) - 1) * (settings.value.pageSize ?? 5)))
  const visibleItems = computed(() =>
    records.slice(
      firstItem.value,
      Math.min(firstItem.value + (settings.value.pageSize ?? 5), settings.value.total ?? 0)
    )
  )
  const lastItem = computed(() => Math.min(firstItem.value + visibleItems.value.length, settings.value.total ?? 0))
  const idRange = computed(() =>
    visibleItems.value.length ? `${firstItem.value + 1}–${lastItem.value}` : "нет записей"
  )

  function setText(key: Key, value: string) {
    const numeric: Key[] = ["modelValue", "pageSize", "total", "visiblePages"]
    settings.value = { ...settings.value, [key]: numeric.includes(key) && value !== "" ? Number(value) : value }
  }
  function setBoolean(key: Key, value: boolean) {
    settings.value = { ...settings.value, [key]: value }
  }
  function onPage(value: number) {
    eventCounts.value = { ...eventCounts.value, model: eventCounts.value.model + 1 }
    settings.value = { ...settings.value, modelValue: value }
    lastEvent.value = `update:modelValue · ${value}`
  }
  function onPageSize(value: number) {
    eventCounts.value = { ...eventCounts.value, pageSize: eventCounts.value.pageSize + 1 }
    settings.value = { ...settings.value, pageSize: value }
    lastEvent.value = `update:pageSize · ${value}`
  }
  function setPageSizes(raw: string) {
    try {
      const value: unknown = JSON.parse(raw)
      if (
        !Array.isArray(value) ||
        value.some((size) => typeof size !== "number" || !Number.isFinite(size) || size <= 0)
      )
        throw new TypeError("Ожидается массив положительных чисел.")
      settings.value = { ...settings.value, pageSizes: value }
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте массив pageSizes."
    }
  }
  function setSelectProps(raw: string) {
    selectPropsDraft.value = raw
    try {
      settings.value = { ...settings.value, selectProps: parseSelectProps(raw) }
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте selectProps."
    }
  }
  function chooseSample(sample: Partial<PaginationProps>) {
    settings.value = { ...settings.value, ...sample }
    selectPropsDraft.value = JSON.stringify(settings.value.selectProps ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = { ...props.scenario.initial }
    selectPropsDraft.value = JSON.stringify(props.scenario.initial.selectProps ?? {}, null, 2)
    eventCounts.value = { model: 0, pageSize: 0 }
    lastEvent.value = "—"
    focused.value = false
    error.value = ""
  }
  function recreate() {
    revision.value++
    focused.value = false
  }
  function focusPagination() {
    paginationRef.value?.focus({ preventScroll: true })
    nextTick(() => (focused.value = document.activeElement === rootElement()))
  }
  function rootElement(): HTMLElement | undefined {
    return paginationRef.value?.paginationRef as unknown as HTMLElement | undefined
  }
  function goToPage(page: number) {
    paginationRef.value?.switchPage(page)
  }
  function goToPageSize(size: number) {
    paginationRef.value?.switchPageSize(size)
  }
  const eventHandlers = {
    "update:modelValue": onPage,
    "update:pageSize": onPageSize
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="changed"
    @reset="reset"
    @recreate="recreate">
    <div class="grid gap-4">
      <Pagination :key="revision" ref="paginationRef" v-bind="settings" v-on="eventHandlers" />
      <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-neutral-700">
        <table class="w-full text-left text-sm">
          <caption class="sr-only">
            Записи текущей страницы
            {{
              settings.modelValue ?? 1
            }}
            из
            {{
              settings.total ?? 0
            }}
          </caption>
          <thead class="bg-slate-100 text-xs uppercase text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
            <tr>
              <th class="px-3 py-2">ID</th>
              <th class="px-3 py-2">Запись</th>
              <th class="px-3 py-2">Раздел</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="record in visibleItems"
              :key="record.id"
              class="border-t border-slate-200 dark:border-neutral-800">
              <td class="px-3 py-2 font-mono">{{ record.id }}</td>
              <td class="px-3 py-2">{{ record.name }}</td>
              <td class="px-3 py-2">{{ record.category }}</td>
            </tr>
            <tr v-if="!visibleItems.length" class="border-t border-slate-200 dark:border-neutral-800">
              <td colspan="3" class="px-3 py-5 text-center text-slate-500">
                Для выбранного номера страницы записей нет.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Текущая страница</dt>
        <dd>{{ settings.modelValue ?? 1 }}</dd>
        <dt class="text-neutral-500">Диапазон записей</dt>
        <dd>{{ idRange }}</dd>
        <dt class="text-neutral-500">Размер страницы</dt>
        <dd>{{ settings.pageSize ?? 5 }}</dd>
        <dt class="text-neutral-500">События модели / размера</dt>
        <dd>{{ eventCounts.model }} / {{ eventCounts.pageSize }}</dd>
        <dt class="text-neutral-500">Последнее событие</dt>
        <dd>{{ lastEvent }}</dd>
        <dt class="text-neutral-500">Фокус</dt>
        <dd>{{ focused ? "корневой nav" : "не в компоненте" }}</dd>
      </dl>
    </template>
    <template #samples>
      <button
        v-for="(sample, index) in scenario.samples"
        :key="index"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="chooseSample(sample)">
        Пример {{ index + 1 }}
      </button>
      <button
        v-if="scenario.id === 'controlled-model' || scenario.id === 'custom'"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="goToPage(2)">
        switchPage(2)
      </button>
      <button
        v-if="scenario.id === 'controlled-model' || scenario.id === 'custom'"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="goToPageSize(20)">
        switchPageSize(20)
      </button>
      <button
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="focusPagination">
        focus()
      </button>
    </template>
    <template #controls>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'pageSizes'" class="grid gap-1.5 text-xs font-medium"
          >pageSizes · JSON
          <textarea
            :value="JSON.stringify(settings.pageSizes ?? null, null, 2)"
            rows="3"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setPageSizes(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'selectProps'" class="grid gap-1.5 text-xs font-medium"
          >selectProps · JSON
          <textarea
            :value="selectPropsDraft || JSON.stringify(settings.selectProps ?? {}, null, 2)"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setSelectProps(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'mode' || key === 'visiblePages'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option v-if="key === 'mode'" value="">По умолчанию</option>
            <option v-for="option in key === 'mode' ? choices.mode : pageSizeOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </label>
        <label
          v-else-if="key === 'infoText' || key === 'pageSizeSelector' || key === 'navigationButtons'"
          class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />{{ key }}
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            :type="key === 'modelValue' || key === 'pageSize' || key === 'total' ? 'number' : 'text'"
            :min="key === 'modelValue' || key === 'pageSize' ? 1 : 0"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
