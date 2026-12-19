<script setup lang="ts">
  import { computed, nextTick, ref, unref } from "vue"
  import Split from "fishtvue/split"
  import type { Panel, SplitExpose, SplitProps } from "fishtvue/split"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseClasses, parsePanels, type Key, type Scenario } from "@playground/testing/split"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<SplitProps>(cloneSettings(props.scenario.initial))
  const split = ref<SplitExpose>()
  const mountKey = ref(0)
  const panelsDraft = ref(JSON.stringify(props.scenario.initial.panels, null, 2))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const error = ref("")
  const eventCount = ref(0)
  const lastEvent = ref("—")
  const currentSizes = computed(() => unref(split.value?.sizePanels) ?? {})
  const activePanels = computed(() => settings.value.panels.filter((panel) => !panel.hidden))
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))

  function cloneSettings(value: SplitProps): SplitProps {
    return {
      ...value,
      panels: JSON.parse(JSON.stringify(unref(value.panels))) as Panel[],
      classes: value.classes ? { ...value.classes } : undefined
    }
  }
  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value } as SplitProps
  }
  function setText(key: Key, value: string) {
    update(key, value)
  }
  function setPanels(raw: string) {
    panelsDraft.value = raw
    try {
      update("panels", parsePanels(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте массив panels."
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
  function chooseSample(sample: Partial<SplitProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    panelsDraft.value = JSON.stringify(unref(settings.value.panels), null, 2)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    if (settings.value.autoSaveName) localStorage.removeItem(`fv-split-${settings.value.autoSaveName}`)
    settings.value = cloneSettings(props.scenario.initial)
    panelsDraft.value = JSON.stringify(unref(settings.value.panels), null, 2)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    mountKey.value++
    eventCount.value = 0
    lastEvent.value = "—"
    error.value = ""
  }
  function record(event: string, payload?: unknown) {
    eventCount.value++
    const detail = payload && typeof payload === "object" ? JSON.stringify(payload) : String(payload ?? "")
    lastEvent.value = `${event}${detail ? ` · ${detail}` : ""}`
  }
  function focusSeparator() {
    split.value?.focus()
  }
  function recreate() {
    mountKey.value++
  }
  async function resetSavedSize() {
    if (settings.value.autoSaveName) localStorage.removeItem(`fv-split-${settings.value.autoSaveName}`)
    mountKey.value++
    await nextTick()
    record("localStorage", "размеры очищены, исходные значения смонтированы")
  }
  const handlers = {
    "updated-panels": (sizes: Record<string, number>) => record("updated-panels", sizes),
    "updated-size-panel": (size: number, name: string) => record("updated-size-panel", { name, size }),
    "start-resize-panel": (_event?: PointerEvent, name?: string) => record("start-resize-panel", name),
    "stop-resize-panel": (_event?: PointerEvent, name?: string) => record("stop-resize-panel", name),
    "move-resize-panel": (_event: PointerEvent, name: string) => record("move-resize-panel", name),
    "out-resize-panel": (_event: PointerEvent, name: string) => record("out-resize-panel", name)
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
    <div class="grid gap-3">
      <div class="h-72 overflow-hidden rounded-lg border border-slate-200 dark:border-neutral-700">
        <Split :key="mountKey" ref="split" v-bind="settings" class="h-full w-full" v-on="handlers">
          <template v-for="(panel, index) in activePanels" :key="panel.name" #[panel.name]="{ size, panel: slotPanel }">
            <div
              class="flex h-full min-h-0 flex-col gap-2 overflow-auto p-3"
              :class="index % 2 ? 'bg-white dark:bg-neutral-900' : 'bg-slate-50 dark:bg-neutral-950/60'">
              <div class="flex items-center justify-between gap-2">
                <strong class="truncate text-xs">{{ panel.label ?? panel.name }}</strong>
                <span class="shrink-0 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] dark:bg-neutral-800"
                  >{{ Math.round(size * 10) / 10 }} {{ settings.units === "pixels" ? "px" : "%" }}</span
                >
              </div>
              <p class="text-[11px] leading-4 text-slate-600 dark:text-neutral-400">
                Slot `{{ slotPanel.name }}`. Пользовательское поле label и ограничения доступны через panel.
              </p>
              <div class="mt-auto flex flex-wrap gap-1 text-[10px]">
                <span
                  v-if="panel.minSize !== undefined"
                  class="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                  >min {{ panel.minSize }}</span
                >
                <span
                  v-if="panel.maxSize !== undefined"
                  class="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                  >max {{ panel.maxSize }}</span
                >
                <span v-if="panel.disabled" class="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-neutral-800"
                  >disabled</span
                >
              </div>
            </div>
          </template>
        </Split>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="focusSeparator">
          Фокусировать разделитель
        </button>
        <button
          v-if="settings.autoSaveName"
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="resetSavedSize">
          Очистить сохранённый размер
        </button>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Размеры</dt>
        <dd>
          {{
            Object.entries(currentSizes)
              .map(([name, size]) => `${name}: ${Math.round(size * 10) / 10}`)
              .join(" · ") || "ожидают mount"
          }}
        </dd>
        <dt class="text-neutral-500">Ориентация / единицы</dt>
        <dd>{{ settings.orientation ?? "horizontal" }} · {{ settings.units ?? "percentages" }}</dd>
        <dt class="text-neutral-500">События</dt>
        <dd>{{ eventCount }}</dd>
        <dt class="text-neutral-500">Последнее событие</dt>
        <dd class="break-all">{{ lastEvent }}</dd>
        <dt class="text-neutral-500">Разделители</dt>
        <dd>{{ Math.max(activePanels.length - 1, 0) }}</dd>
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
        <label v-if="key === 'panels'" class="grid gap-1.5 text-xs font-medium"
          >panels · JSON
          <textarea
            :value="panelsDraft"
            rows="9"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setPanels(($event.target as HTMLTextAreaElement).value)" />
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
        <label
          v-else-if="key === 'orientation' || key === 'units' || key === 'separatorType'"
          class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'separatorFade'" class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="settings.separatorFade !== false"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />separatorFade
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
      <p v-if="error" role="alert" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
