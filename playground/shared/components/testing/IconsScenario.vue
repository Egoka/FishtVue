<script setup lang="ts">
  import { computed, ref } from "vue"
  import Icons from "fishtvue/icons"
  import type { IconsExpose, IconsProps } from "fishtvue/icons"
  import TestSection from "./TestSection.vue"
  import {
    heroIcons,
    iconifyExamples,
    parseClasses,
    parseStyle,
    type Key,
    type Scenario,
    variants
  } from "@playground/testing/icons"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<IconsProps>(cloneSettings(props.scenario.initial))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const styleDraft = ref(JSON.stringify(props.scenario.initial.style ?? {}, null, 2))
  const icons = ref<IconsExpose>()
  const error = ref("")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))

  function cloneSettings(value: IconsProps): IconsProps {
    return JSON.parse(JSON.stringify(value)) as IconsProps
  }
  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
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
  function setStyle(raw: string) {
    styleDraft.value = raw
    try {
      update("style", parseStyle(raw))
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте объект style."
    }
  }
  function chooseSample(sample: Partial<IconsProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    styleDraft.value = JSON.stringify(settings.value.style ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    classesDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    styleDraft.value = JSON.stringify(props.scenario.initial.style ?? {}, null, 2)
    error.value = ""
  }
</script>

<template>
  <TestSection
    :id="scenario.id"
    :title="scenario.title"
    :description="scenario.description"
    :eager="eager"
    :changed="changed"
    @reset="reset">
    <div
      class="flex min-h-24 items-center justify-center gap-4 rounded-lg border border-slate-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-950">
      <Icons ref="icons" v-bind="settings" />
      <span class="text-sm text-neutral-500">Предпросмотр type</span>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">type</dt>
        <dd class="break-all">{{ icons?.type ?? settings.type }}</dd>
        <dt class="text-neutral-500">variant</dt>
        <dd>{{ icons?.variant ?? settings.variant ?? "outline" }}</dd>
        <dt class="text-neutral-500">label</dt>
        <dd>{{ icons?.label || "— декоративная" }}</dd>
        <dt class="text-neutral-500">root</dt>
        <dd>{{ icons?.classBase ?? "—" }}</dd>
        <dt class="text-neutral-500">svg</dt>
        <dd>{{ icons?.classIcon ?? "—" }}</dd>
        <dt class="text-neutral-500">ARIA</dt>
        <dd>{{ settings.label ? 'role="img" + aria-label' : "декоративная · SVG aria-hidden" }}</dd>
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
        <div v-if="key === 'type'" class="grid gap-2">
          <label class="grid gap-1.5 text-xs font-medium"
            >type · Heroicons и Iconify
            <input
              :value="settings.type"
              type="text"
              list="icons-presets"
              class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
              @input="update(key, ($event.target as HTMLInputElement).value)" />
            <datalist id="icons-presets">
              <option v-for="name in heroIcons" :key="name" :value="name" />
              <option v-for="name in iconifyExamples" :key="name" :value="name" />
            </datalist>
          </label>
        </div>
        <label v-else-if="key === 'variant'" class="grid gap-1.5 text-xs font-medium"
          >variant
          <select
            :value="settings.variant ?? 'outline'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="variant in variants" :key="variant" :value="variant">{{ variant }}</option>
          </select>
        </label>
        <label v-else-if="key === 'label'" class="grid gap-1.5 text-xs font-medium"
          >label · пусто для декоративной иконки
          <input
            :value="settings.label ?? ''"
            type="text"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value)" />
        </label>
        <label v-else-if="key === 'class'" class="grid gap-1.5 text-xs font-medium"
          >class · root
          <input
            :value="String(settings.class ?? '')"
            type="text"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value)" />
        </label>
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >style · CSSProperties JSON
          <textarea
            :value="styleDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setStyle(($event.target as HTMLTextAreaElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
      <p class="text-xs text-neutral-500">
        Icons не имеет slots, emits или v-model. Имя вне локального реестра Heroicons переходит в асинхронную ветку
        Iconify.
      </p>
    </template>
  </TestSection>
</template>
