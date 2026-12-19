<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, shallowRef } from "vue"
  import VirtualScroller from "fishtvue/virtualscroller"
  import type { VirtualScrollerExpose, VirtualScrollerProps } from "fishtvue/virtualscroller"
  import TestSection from "./TestSection.vue"
  import {
    choices,
    groups,
    makeItems,
    parseClasses,
    type Key,
    type Scenario
  } from "@playground/testing/virtualscroller"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = shallowRef<VirtualScrollerProps>({ ...props.scenario.initial })
  const revision = ref(0)
  const scroller = ref<VirtualScrollerExpose>()
  const classDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const error = ref("")
  const itemCount = ref(props.scenario.initial.items?.length ?? 240)
  const slotMode = ref<"item" | "content">("item")
  const showHeader = ref(true)
  const showFooter = ref(false)
  const customLoader = ref(true)
  const eventCounts = ref({ scroll: 0, range: 0, lazy: 0 })
  const lastEvent = ref("—")
  const lastScroll = ref("—")
  const lazyPayload = ref("—")
  const renderedRange = ref("—")
  const loadingTimer = ref<ReturnType<typeof setTimeout>>()
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const isGrid = computed(() => settings.value.orientation === "both")
  const isHorizontal = computed(() => settings.value.orientation === "horizontal")
  const currentItemSize = computed(() => settings.value.itemSize)

  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
    if (key === "items") {
      const count = Number(value)
      itemCount.value = Number.isFinite(count) ? count : 0
      settings.value.items = makeItems(itemCount.value)
    }
  }
  function setText(key: Key, value: string) {
    const numeric: Key[] = ["scrollHeight", "scrollWidth", "overscan", "threshold", "throttle", "estimatedItemSize"]
    update(key, numeric.includes(key) && value !== "" ? Number(value) : value)
  }
  function setBoolean(key: Key, value: boolean) {
    update(key, value)
  }
  function setItemSize(value: string) {
    const next =
      value === "auto" ? "auto" : value === "variable" ? (index: number) => (index % 4 === 0 ? 64 : 40) : Number(value)
    update("itemSize", next)
  }
  function setClasses(raw: string) {
    classDraft.value = raw
    try {
      update("classes", parseClasses(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте classes."
    }
  }
  function chooseSample(sample: Partial<VirtualScrollerProps>) {
    settings.value = { ...settings.value, ...sample }
    if (sample.items) itemCount.value = sample.items.length
    classDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = { ...props.scenario.initial }
    itemCount.value = props.scenario.initial.items?.length ?? 240
    classDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    slotMode.value = "item"
    showHeader.value = true
    showFooter.value = false
    customLoader.value = true
    eventCounts.value = { scroll: 0, range: 0, lazy: 0 }
    lastEvent.value = "—"
    lastScroll.value = "—"
    lazyPayload.value = "—"
    renderedRange.value = "—"
    error.value = ""
  }
  function recreate() {
    revision.value++
  }
  function onScroll(payload: { scrollTop: number; scrollLeft: number; direction: string }) {
    eventCounts.value.scroll++
    lastScroll.value = `${payload.direction} · top ${Math.round(payload.scrollTop)} · left ${Math.round(payload.scrollLeft)}`
    lastEvent.value = "scroll"
  }
  function onRange(payload: { first: number; last: number }) {
    eventCounts.value.range++
    renderedRange.value = `${payload.first}–${payload.last}`
    lastEvent.value = "scroll-index-change"
  }
  function onLazy(payload: { first: number; last: number }) {
    eventCounts.value.lazy++
    lazyPayload.value = `${payload.first}–${payload.last}`
    lastEvent.value = "lazy-load"
    if (!settings.value.loading) {
      update("loading", true)
      if (loadingTimer.value) clearTimeout(loadingTimer.value)
      loadingTimer.value = setTimeout(() => {
        const nextCount = itemCount.value + 60
        itemCount.value = nextCount
        settings.value = { ...settings.value, items: makeItems(nextCount), loading: false }
      }, 450)
    }
  }
  const eventHandlers = {
    scroll: onScroll,
    "scroll-index-change": onRange,
    "lazy-load": onLazy
  }
  function setLoading(value: boolean) {
    if (loadingTimer.value) clearTimeout(loadingTimer.value)
    update("loading", value)
  }
  function jumpTo(index: number) {
    scroller.value?.scrollToIndex(index)
    renderedRange.value = `${scroller.value?.getRenderedRange().first ?? 0}–${scroller.value?.getRenderedRange().last ?? 0}`
  }
  function bringIntoView(index: number) {
    scroller.value?.scrollInView(index, "auto", "smooth")
  }
  function refresh() {
    scroller.value?.refresh()
    renderedRange.value = `${scroller.value?.getRenderedRange().first ?? 0}–${scroller.value?.getRenderedRange().last ?? 0}`
  }
  function inspectRange() {
    const range = scroller.value?.getRenderedRange()
    renderedRange.value = range ? `${range.first}–${range.last}` : "—"
  }
  function itemStyle(index: number) {
    if (currentItemSize.value === "auto") return { minHeight: "38px" }
    const size =
      typeof currentItemSize.value === "function"
        ? currentItemSize.value(index, settings.value.items?.[index])
        : currentItemSize.value
    const px = typeof size === "number" ? `${size}px` : "40px"
    return isHorizontal.value
      ? { width: px, minWidth: px, height: "100%" }
      : isGrid.value
        ? { height: px, overflow: "hidden" }
        : { height: px, minHeight: px }
  }
  onBeforeUnmount(() => {
    if (loadingTimer.value) clearTimeout(loadingTimer.value)
  })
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
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="font-semibold">Slots</span>
        <label class="flex items-center gap-1.5"><input v-model="slotMode" type="radio" value="item" /> item</label>
        <label class="flex items-center gap-1.5"
          ><input v-model="slotMode" type="radio" value="content" /> content</label
        >
        <label class="flex items-center gap-1.5"><input v-model="showHeader" type="checkbox" /> header</label>
        <label class="flex items-center gap-1.5"><input v-model="showFooter" type="checkbox" /> footer</label>
        <label class="flex items-center gap-1.5"><input v-model="customLoader" type="checkbox" /> loader slot</label>
      </div>
      <div
        class="overflow-auto rounded-lg border border-slate-200 bg-white p-2 dark:border-neutral-700 dark:bg-neutral-950">
        <VirtualScroller :key="revision" ref="scroller" v-bind="settings" v-on="eventHandlers">
          <template v-if="showHeader" #header>
            <div
              class="mb-2 flex items-center justify-between border-b border-slate-200 pb-2 text-xs dark:border-neutral-700">
              <strong>Заголовок списка</strong><span>Всего элементов: {{ settings.items?.length ?? 0 }}</span>
            </div>
          </template>
          <template #item="{ item, index, active }">
            <article
              class="flex items-center justify-between gap-3 border-b border-slate-100 px-3 text-xs dark:border-neutral-800"
              :class="[
                active ? 'bg-white dark:bg-neutral-950' : 'bg-slate-50 text-slate-500 dark:bg-neutral-900',
                isGrid ? 'flex-col items-start justify-center border-r' : ''
              ]"
              :style="itemStyle(index)">
              <span class="font-mono text-slate-500">{{ String(index).padStart(4, "0") }}</span>
              <span class="min-w-0 flex-1 truncate font-medium">{{ item.name }}</span>
              <span v-if="!isGrid" class="text-slate-500">{{ item.group }}</span>
              <span
                v-if="currentItemSize === 'auto' && index % 4 === 0 && !isHorizontal"
                class="w-full text-slate-500"
                >{{ item.detail }}</span
              >
              <span class="sr-only">{{ active ? "visible" : "overscan" }}</span>
            </article>
          </template>
          <template v-if="slotMode === 'content'" #content="{ items, first, getItemOptions }">
            <div
              v-for="(item, position) in items"
              :key="first + position"
              class="flex items-center gap-3 border-b border-sky-100 bg-sky-50 px-3 text-xs dark:border-sky-950 dark:bg-sky-950/30"
              :style="itemStyle(first + position)">
              <span class="font-mono text-slate-500">{{ getItemOptions(first + position).index }}</span>
              <span class="font-semibold">{{ item.name }}</span>
              <span class="text-slate-500">content slot</span>
            </div>
          </template>
          <template v-if="customLoader" #loader="{ index }">
            <div
              class="flex items-center gap-2 border-t border-amber-300 bg-amber-50 px-3 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
              <span class="size-2 animate-pulse rounded-full bg-amber-500" /> Loading next batch from index {{ index }}…
            </div>
          </template>
          <template v-if="showFooter" #footer>
            <div class="mt-2 border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-neutral-700">
              Нижний slot за областью прокрутки
            </div>
          </template>
        </VirtualScroller>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="jumpTo(Math.max(0, Math.floor((itemCount - 1) / 2)))">
          scrollToIndex(середина)
        </button>
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="bringIntoView(Math.max(0, itemCount - 3))">
          scrollInView(хвост)
        </button>
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="refresh">
          refresh()
        </button>
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="inspectRange">
          getRenderedRange()
        </button>
        <button
          v-if="scenario.id.includes('lazy') || scenario.id === 'custom'"
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="setLoading(!settings.loading)">
          {{ settings.loading ? "Завершить loading" : "Включить loading" }}
        </button>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Всего элементов</dt>
        <dd>{{ settings.items?.length ?? 0 }}</dd>
        <dt class="text-neutral-500">Виртуализация</dt>
        <dd>{{ scroller?.isVirtual ? "включена" : "выключена" }} · threshold {{ settings.threshold ?? 100 }}</dd>
        <dt class="text-neutral-500">Ось / scrollbar</dt>
        <dd>
          {{ scroller?.orientation ?? settings.orientation ?? "vertical" }} /
          {{ scroller?.scrollbar ?? settings.scrollbar ?? "macos" }}
        </dd>
        <dt class="text-neutral-500">Диапазон рендера · конец не включён</dt>
        <dd>{{ renderedRange }} <button type="button" class="underline" @click="inspectRange">обновить</button></dd>
        <dt class="text-neutral-500">scroll / range / lazy</dt>
        <dd>{{ eventCounts.scroll }} / {{ eventCounts.range }} / {{ eventCounts.lazy }}</dd>
        <dt class="text-neutral-500">Последнее событие</dt>
        <dd>{{ lastEvent }} · {{ lastScroll }}</dd>
        <dt class="text-neutral-500">lazy-load payload</dt>
        <dd>{{ lazyPayload }}</dd>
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
        <label v-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label
          v-else-if="key === 'itemSize' || key === 'orientation' || key === 'scrollbar'"
          class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="
              key === 'itemSize'
                ? typeof settings.itemSize === 'function'
                  ? 'variable'
                  : String(settings.itemSize ?? 'auto')
                : String(settings[key] ?? '')
            "
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="
              key === 'itemSize'
                ? setItemSize(($event.target as HTMLSelectElement).value)
                : setText(key, ($event.target as HTMLSelectElement).value)
            ">
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label
          v-else-if="['lazy', 'appendOnly', 'loading', 'loader'].includes(key)"
          class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />{{ key }}
        </label>
        <label v-else-if="key === 'items'" class="grid gap-1.5 text-xs font-medium"
          >items · количество
          <input
            type="number"
            min="0"
            max="10000"
            :value="itemCount"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            :type="
              ['scrollHeight', 'scrollWidth', 'overscan', 'threshold', 'throttle', 'estimatedItemSize'].includes(key)
                ? 'number'
                : 'text'
            "
            :min="['overscan', 'threshold', 'throttle'].includes(key) ? 0 : undefined"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
