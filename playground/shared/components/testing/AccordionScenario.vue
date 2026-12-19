<script setup lang="ts">
  import { computed, nextTick, ref, unref } from "vue"
  import Accordion, { AccordionItem } from "fishtvue/accordion"
  import type { AccordionExpose, AccordionItemData, AccordionProps } from "fishtvue/accordion"
  import TestSection from "./TestSection.vue"
  import {
    choices,
    groups,
    makeItems,
    parseClasses,
    parseItems,
    type Key,
    type Scenario
  } from "@playground/testing/accordion"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<AccordionProps>(cloneSettings(props.scenario.initial))
  const accordion = ref<AccordionExpose>()
  const itemsDraft = ref(JSON.stringify(props.scenario.initial.items ?? [], null, 2))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const error = ref("")
  const compoundMode = ref(props.scenario.id === "compound-api")
  const useTitleSlot = ref(props.scenario.id === "custom-slots")
  const useSubtitleSlot = ref(true)
  const eventCount = ref(0)
  const lastEvent = ref("—")
  const focusedTitle = ref("—")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const openItems = computed(
    () =>
      unref(accordion.value?.dataItems)
        ?.filter((item) => item.open)
        .map((item) => item.title) ?? []
  )
  const rootPresent = computed(() => unref(accordion.value?.rootRef) != null)

  function cloneSettings(value: AccordionProps): AccordionProps {
    return {
      ...value,
      items: value.items ? (JSON.parse(JSON.stringify(value.items)) as AccordionItemData[]) : [],
      classes: value.classes ? { ...value.classes } : undefined
    }
  }
  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setText(key: Key, value: string) {
    update(key, key === "animationDuration" && value !== "" ? Number(value) : value)
  }
  function setBoolean(key: Key, value: boolean) {
    update(key, value)
  }
  function setItems(raw: string) {
    itemsDraft.value = raw
    try {
      update("items", parseItems(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте массив items."
    }
  }
  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      update("classes", parseClasses(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте объект classes."
    }
  }
  function chooseSample(sample: Partial<AccordionProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    itemsDraft.value = JSON.stringify(settings.value.items ?? [], null, 2)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    itemsDraft.value = JSON.stringify(settings.value.items ?? [], null, 2)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    compoundMode.value = props.scenario.id === "compound-api"
    useTitleSlot.value = props.scenario.id === "custom-slots"
    useSubtitleSlot.value = true
    eventCount.value = 0
    lastEvent.value = "—"
    focusedTitle.value = "—"
    error.value = ""
  }
  function onToggle(payload: { key: number; open: boolean; items: AccordionItemData[] }) {
    eventCount.value++
    lastEvent.value = `key ${payload.key} · ${payload.open ? "open" : "closed"} · ${payload.items.filter((item) => item.open).length} открыто`
  }
  async function toggleSecond() {
    accordion.value?.toggle(1)
    await nextTick()
    readFocused()
  }
  function focusSecond() {
    accordion.value?.focus(1)
    readFocused()
  }
  function readFocused() {
    const active = document.activeElement?.textContent?.trim()
    focusedTitle.value = active?.slice(0, 60) || "—"
  }
  const eventHandlers = { toggle: onToggle }
  const customItems = [
    { title: "Профиль", open: true, subtitle: "Содержимое из default slot компонента AccordionItem." },
    { title: "Настройки", subtitle: "Subtitle fallback без compound slot." },
    { title: "Интеграции", subtitle: "Можно открыть отдельно или совместно с другими секциями." }
  ]
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="changed"
    @reset="reset">
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        <label class="flex items-center gap-1.5"
          ><input v-model="compoundMode" type="checkbox" /> compound AccordionItem</label
        >
        <label class="flex items-center gap-1.5"><input v-model="useTitleSlot" type="checkbox" /> title slot</label>
        <label class="flex items-center gap-1.5"
          ><input v-model="useSubtitleSlot" type="checkbox" /> item-subtitle slot</label
        >
      </div>
      <div class="rounded-lg border border-slate-200 bg-white px-4 py-2 dark:border-neutral-700 dark:bg-neutral-950">
        <Accordion
          ref="accordion"
          v-bind="{ ...settings, items: compoundMode ? [] : settings.items }"
          v-on="eventHandlers">
          <template v-if="compoundMode">
            <AccordionItem
              v-for="(item, index) in customItems"
              :key="item.title"
              :title="item.title"
              :subtitle="item.subtitle"
              :open="index === 0">
              <div
                v-if="index === 0"
                class="rounded-md bg-violet-50 p-3 text-sm text-violet-950 dark:bg-violet-950 dark:text-violet-100">
                Rich content из default slot: пользовательский компонент, текст или произвольная разметка.
              </div>
            </AccordionItem>
          </template>
          <template v-if="useTitleSlot" #title="{ title }">
            <span class="flex w-full items-center justify-between gap-3 text-left">
              <span>{{ title }}</span
              ><span
                class="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-normal text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                >custom title slot</span
              >
            </span>
          </template>
          <template v-if="useSubtitleSlot" #item-subtitle="{ title, subtitle, detail }">
            <div class="grid gap-1 border-s-2 border-emerald-400 ps-3 pb-3 text-sm">
              <strong>{{ title }}</strong
              ><span>{{ subtitle }}</span
              ><span v-if="detail" class="text-xs text-slate-500">{{ detail }}</span>
            </div>
          </template>
          <template #details="{ title, detail }">
            <div class="rounded-md bg-sky-50 p-3 text-sm dark:bg-sky-950">
              <strong>{{ title }}</strong>
              <p class="mt-1">{{ detail }}</p>
              <p>Динамический slot `details` выбран полем template секции.</p>
            </div>
          </template>
        </Accordion>
        <p v-if="!rootPresent" class="py-5 text-center text-sm text-slate-500">
          Нет секций. Добавьте их через редактор items.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="toggleSecond">
          toggle(1)
        </button>
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="focusSecond">
          focus(1)
        </button>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Источник секций</dt>
        <dd>{{ compoundMode ? "compound AccordionItem" : "schema items" }}</dd>
        <dt class="text-neutral-500">Root</dt>
        <dd>{{ rootPresent ? "смонтирован" : "отсутствует" }} · rootRef</dd>
        <dt class="text-neutral-500">Раскрыты</dt>
        <dd>{{ openItems.length ? openItems.join(", ") : "нет" }}</dd>
        <dt class="text-neutral-500">События toggle</dt>
        <dd>{{ eventCount }}</dd>
        <dt class="text-neutral-500">Последний payload</dt>
        <dd>{{ lastEvent }}</dd>
        <dt class="text-neutral-500">Фокус</dt>
        <dd>{{ focusedTitle }}</dd>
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
    </template>
    <template #controls>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'items'" class="grid gap-1.5 text-xs font-medium"
          >items · JSON
          <textarea
            :value="itemsDraft"
            rows="8"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setItems(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="5"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'multiple'" class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings.multiple)"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />multiple
        </label>
        <label v-else-if="key === 'icon'" class="grid gap-1.5 text-xs font-medium"
          >icon
          <select
            :value="String(settings.icon ?? 'ChevronDown')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.icon" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'animationDuration'" class="grid gap-1.5 text-xs font-medium"
          >animationDuration · ms
          <select
            :value="String(settings.animationDuration ?? 300)"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.animationDuration" :key="option" :value="option">{{ option }} ms</option>
          </select>
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            type="text"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
