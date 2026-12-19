<script setup lang="ts">
  import { computed, ref, unref } from "vue"
  import Separator from "fishtvue/separator"
  import type { SeparatorExpose, SeparatorProps } from "fishtvue/separator"
  import TestSection from "./TestSection.vue"
  import { choices, groups, type Key, type Scenario } from "@playground/testing/separator"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<SeparatorProps>({
    ...props.scenario.initial,
    classes: props.scenario.initial.classes ? { ...props.scenario.initial.classes } : undefined
  })
  const separator = ref<SeparatorExpose>()
  const previewRoot = ref<HTMLElement>()
  const mountKey = ref(0)
  const contentText = ref("OR")
  const showContent = ref(true)
  const rtl = ref(false)
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const error = ref("")
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      contentText.value !== "OR" ||
      !showContent.value ||
      rtl.value
  )
  const semantics = computed(() => {
    const root = previewRoot.value?.querySelector("[data-separator]")
    const segments = Array.from(root?.querySelectorAll("[data-separator-start], [data-separator-end]") ?? [])
    return {
      role: root?.getAttribute("role") ?? "—",
      orientation: root?.getAttribute("aria-orientation") ?? "—",
      hiddenSegments: segments.filter((segment) => segment.getAttribute("aria-hidden") === "true").length,
      totalSegments: segments.length
    }
  })
  const resolved = computed(() => ({
    orientation: unref(separator.value?.orientation),
    content: unref(separator.value?.content),
    gradient: unref(separator.value?.gradient),
    gradientLength: unref(separator.value?.gradientLength),
    depth: unref(separator.value?.depth)
  }))

  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value } as SeparatorProps
  }
  function setText(key: Key, value: string) {
    if (key === "class") update(key, value)
  }
  function setGradient(value: string) {
    const gradient = (
      value === "none"
        ? false
        : value === "boolean"
          ? true
          : value.startsWith("range-")
            ? (value.slice(6).split("-").map(Number) as [number, number])
            : Number(value)
    ) as SeparatorProps["gradient"]
    update("gradient", gradient)
  }
  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        throw new TypeError("Ожидается объект classes.")
      update("classes", parsed as NonNullable<SeparatorProps["classes"]>)
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте объект classes."
    }
  }
  function chooseSample(sample: Partial<SeparatorProps>) {
    settings.value = {
      ...settings.value,
      ...sample,
      classes: sample.classes ? { ...sample.classes } : settings.value.classes
    }
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = {
      ...props.scenario.initial,
      classes: props.scenario.initial.classes ? { ...props.scenario.initial.classes } : undefined
    }
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    contentText.value = "OR"
    showContent.value = true
    rtl.value = false
    error.value = ""
  }
  function recreate() {
    mountKey.value++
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
      <label class="flex items-center gap-2 text-xs"><input v-model="rtl" type="checkbox" />RTL-контекст preview</label>
      <label class="flex items-center gap-2 text-xs"
        ><input v-model="showContent" type="checkbox" />Показывать default slot</label
      >
      <label v-if="showContent" class="grid gap-1 text-xs"
        >Текст slot
        <input
          v-model="contentText"
          type="text"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <div
        ref="previewRoot"
        class="flex min-h-28 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-4 dark:border-neutral-700 dark:bg-neutral-950"
        :dir="rtl ? 'rtl' : 'ltr'">
        <div v-if="settings.orientation === 'vertical'" class="flex h-48 w-full items-stretch gap-3">
          <div
            class="flex flex-1 items-center justify-center rounded-md bg-sky-50 text-xs text-slate-600 dark:bg-sky-950 dark:text-neutral-300">
            Левая колонка
          </div>
          <Separator :key="mountKey" ref="separator" v-bind="settings" class="shrink-0">
            <template v-if="showContent">{{ contentText }}</template>
          </Separator>
          <div
            class="flex flex-1 items-center justify-center rounded-md bg-violet-50 text-xs text-slate-600 dark:bg-violet-950 dark:text-neutral-300">
            Правая колонка
          </div>
        </div>
        <div v-else class="flex w-full flex-col gap-3">
          <div class="rounded-md bg-sky-50 px-3 py-2 text-xs text-slate-600 dark:bg-sky-950 dark:text-neutral-300">
            Секция до разделителя
          </div>
          <Separator :key="mountKey" ref="separator" v-bind="settings">
            <template v-if="showContent">{{ contentText }}</template>
          </Separator>
          <div
            class="rounded-md bg-violet-50 px-3 py-2 text-xs text-slate-600 dark:bg-violet-950 dark:text-neutral-300">
            Секция после разделителя
          </div>
        </div>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Resolved props</dt>
        <dd>{{ JSON.stringify(resolved) }}</dd>
        <dt class="text-neutral-500">ARIA из DOM</dt>
        <dd>
          role={{ semantics.role }} · aria-orientation={{ semantics.orientation }} · slot
          {{ showContent ? "включён" : "отключён" }}
        </dd>
        <dt class="text-neutral-500">Декоративные сегменты</dt>
        <dd>{{ semantics.hiddenSegments }} из {{ semantics.totalSegments }} с aria-hidden="true"</dd>
        <dt class="text-neutral-500">Emits / v-model</dt>
        <dd>нет · Separator — presentation-only</dd>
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
            :value="classesDraft"
            rows="7"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'orientation' || key === 'contentPosition'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'gradient'" class="grid gap-1.5 text-xs font-medium"
          >gradient
          <select
            :value="
              settings.gradient === true
                ? 'boolean'
                : settings.gradient === false || settings.gradient === undefined
                  ? 'none'
                  : Array.isArray(settings.gradient)
                    ? `range-${settings.gradient[0]}-${settings.gradient[1]}`
                    : String(settings.gradient)
            "
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setGradient(($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.gradient" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'depth'" class="grid gap-1.5 text-xs font-medium"
          >depth · px
          <select
            :value="String(settings.depth ?? 1)"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, Number(($event.target as HTMLSelectElement).value))">
            <option v-for="option in choices.depth" :key="option" :value="option">{{ option }} px</option>
          </select>
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >class
          <input
            type="text"
            :value="String(settings.class ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" role="alert" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
