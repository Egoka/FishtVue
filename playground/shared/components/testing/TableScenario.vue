<script setup lang="ts">
  import { computed, ref, shallowRef } from "vue"
  import Table from "fishtvue/table"
  import type { TableProps } from "fishtvue/table"
  import TestSection from "./TestSection.vue"
  import {
    choices,
    groups,
    loadLocalTable,
    parseTableClasses,
    parseTableData,
    type Key,
    type Scenario
  } from "@playground/testing/table"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = shallowRef<TableProps>({ ...props.scenario.initial })
  const revision = ref(0)
  const eventCounts = ref<Record<string, number>>({})
  const lastEvent = ref("—")
  const error = ref("")
  const JSON_KEYS: Key[] = [
    "dataSource",
    "columns",
    "toolbar",
    "sort",
    "filter",
    "grouping",
    "pagination",
    "summary",
    "virtual",
    "asyncData",
    "classes"
  ]
  const changed = computed(
    () =>
      JSON.stringify(settings.value, (_key, value) => (typeof value === "function" ? "[function]" : value)) !==
      JSON.stringify(props.scenario.initial, (_key, value) => (typeof value === "function" ? "[function]" : value))
  )
  const drafts = ref<Record<string, string>>({})

  function displayValue(key: Key) {
    const value = settings.value[key]
    if (JSON_KEYS.includes(key)) {
      if (typeof value === "function") return "[локальная asyncData function]"
      return JSON.stringify(value ?? null, null, 2)
    }
    return String(value ?? "")
  }
  function setText(key: Key, value: string) {
    const numeric: Key[] = [
      "visibleRows",
      "loadingRows",
      "loadingThreshold",
      "total",
      "width",
      "height",
      "cellHeight",
      "borderRadius"
    ]
    settings.value = { ...settings.value, [key]: numeric.includes(key) && value !== "" ? Number(value) : value }
  }
  function setBoolean(key: Key, value: boolean) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setAsyncData(enabled: boolean) {
    settings.value = { ...settings.value, asyncData: enabled ? loadLocalTable : undefined }
  }
  function setJSON(key: Key, raw: string) {
    drafts.value[key] = raw
    try {
      if (key === "asyncData") {
        settings.value = { ...settings.value, asyncData: raw.trim() ? loadLocalTable : undefined }
      } else {
        const value =
          key === "dataSource" ? parseTableData(raw) : key === "classes" ? parseTableClasses(raw) : JSON.parse(raw)
        settings.value = { ...settings.value, [key]: value }
      }
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте значение."
    }
  }
  function record(name: string, payload?: unknown) {
    eventCounts.value = { ...eventCounts.value, [name]: (eventCounts.value[name] ?? 0) + 1 }
    try {
      lastEvent.value = `${name} · ${JSON.stringify(payload ?? null).slice(0, 180)}`
    } catch {
      lastEvent.value = name
    }
  }
  function chooseSample(sample: Partial<TableProps>) {
    settings.value = { ...settings.value, ...sample }
    drafts.value = {}
    error.value = ""
    revision.value++
  }
  function recreate() {
    revision.value++
  }
  function reset() {
    settings.value = { ...props.scenario.initial }
    eventCounts.value = {}
    lastEvent.value = "—"
    drafts.value = {}
    error.value = ""
  }
  const eventHandlers = {
    sort: (value: unknown) => record("sort", value),
    filter: (value: unknown) => record("filter", value),
    search: (value: unknown) => record("search", value),
    "result-data": (value: unknown) => record("result-data", value),
    "switch-page": (value: unknown) => record("switch-page", value),
    "switch-page-size": (value: unknown) => record("switch-page-size", value),
    "before-edit-cell": (value: unknown) => record("before-edit-cell", value),
    "after-edit-cell": (value: unknown) => record("after-edit-cell", value),
    "before-edit-row": (value: unknown) => record("before-edit-row", value),
    "after-edit-row": (value: unknown) => record("after-edit-row", value),
    "add-row": (value: unknown) => record("add-row", value),
    "delete-row": (value: unknown) => record("delete-row", value),
    "click-row": (value: unknown) => record("click-row", value),
    "click-cell": (value: unknown) => record("click-cell", value),
    loading: (value: unknown) => record("loading", value),
    "clear-filter": (value: unknown) => record("clear-filter", value)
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
    <div class="min-w-0 overflow-auto">
      <Table :key="revision" v-bind="settings as any" v-on="eventHandlers">
        <template #caption
          ><span class="font-semibold text-emerald-800 dark:text-emerald-200">{{ settings.caption }}</span></template
        >
        <template #header
          ><span v-if="scenario.id === 'slots'" class="text-xs text-neutral-500"
            >Слот header · пользовательское оформление заголовка</span
          ></template
        >
        <template #footer
          ><span v-if="scenario.id === 'slots'" class="text-xs text-neutral-500"
            >Слот footer · интерактивная таблица</span
          ></template
        >
        <template #group="{ item, length }"
          ><span class="font-semibold">{{ item }}</span
          ><span class="ml-2 text-xs text-neutral-500">{{ length }} записей</span></template
        >
        <template #status="{ value }">
          <span
            class="rounded-full px-2 py-1 text-xs"
            :class="
              value === 'Active'
                ? 'bg-emerald-100 text-emerald-800'
                : value === 'Pending'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-neutral-200 text-neutral-700'
            "
            >{{ value }}</span
          >
        </template>
        <template #empty><span>Пустой набор данных. Добавьте строки через редактор ниже.</span></template>
        <template #empty-filter><span>Совпадений нет. Измените строку поиска или очистите фильтры.</span></template>
      </Table>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Строки / total</dt>
        <dd>
          {{ Array.isArray(settings.dataSource) ? settings.dataSource.length : "auto" }} /
          {{ settings.total ?? "auto" }}
        </dd>
        <dt class="text-neutral-500">События</dt>
        <dd>
          {{
            Object.entries(eventCounts)
              .map(([name, count]) => `${name} ${count}`)
              .join(" · ") || "пока нет"
          }}
        </dd>
        <dt class="text-neutral-500">Последнее</dt>
        <dd class="break-all">{{ lastEvent }}</dd>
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
        v-if="scenario.id === 'async-local' || scenario.id === 'operations'"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="record('manual-check', 'Сортируйте, фильтруйте и меняйте страницу')">
        Проверка событий
      </button>
    </template>
    <template #controls>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'asyncData'" class="grid gap-1.5 text-xs font-medium">
          asyncData · локальная функция
          <span class="flex items-center gap-2 font-normal"
            ><input
              type="checkbox"
              :checked="typeof settings.asyncData === 'function'"
              @change="setAsyncData(($event.target as HTMLInputElement).checked)" />Включить безопасную локальную
            загрузку</span
          >
        </label>
        <label
          v-else-if="
            key === 'toolbar' ||
            key === 'sort' ||
            key === 'filter' ||
            key === 'grouping' ||
            key === 'pagination' ||
            key === 'virtual' ||
            key === 'classes' ||
            key === 'columns' ||
            key === 'summary' ||
            key === 'dataSource'
          "
          class="grid gap-1.5 text-xs font-medium">
          {{ key }} · JSON
          <textarea
            :value="drafts[key] ?? displayValue(key)"
            rows="key === 'dataSource' || key === 'columns' ? 7 : 4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setJSON(key, ($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="typeof settings[key] === 'boolean'" class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />{{ key }}
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium">
          {{ key }}
          <select
            v-if="key in choices"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option value="">По умолчанию</option>
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
          <input
            v-else
            :value="displayValue(key)"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
