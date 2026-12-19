<script setup lang="ts">
  import { computed, nextTick, ref, shallowRef } from "vue"
  import Button from "fishtvue/button"
  import type { ButtonProps } from "fishtvue/button"
  import TestSection from "./TestSection.vue"
  import { choices, parseButtonClasses, type Key, type Scenario } from "@playground/testing/button"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const revision = ref(0)
  const settings = shallowRef<ButtonProps>({ ...props.scenario.initial })
  const runtimeProps = computed(() => ({
    ...settings.value,
    href: settings.value.as === "a" ? "#" + props.scenario.id : undefined
  }))
  const label = ref("Продолжить")
  const startSlot = ref(Boolean(props.scenario.startSlot))
  const endSlot = ref(Boolean(props.scenario.endSlot))
  const classDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const classError = ref("")
  const clickCount = ref(0)
  const submitCount = ref(0)
  const resetCount = ref(0)
  const lastClick = ref("—")
  const focused = ref(false)
  const rootComponent = ref<{ focus?: (options?: FocusOptions) => void; blur?: () => void; buttonRef?: HTMLElement }>()
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      label.value !== "Продолжить" ||
      startSlot.value !== Boolean(props.scenario.startSlot) ||
      endSlot.value !== Boolean(props.scenario.endSlot)
  )

  function setText(key: Key, value: string) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setBoolean(key: Key, value: boolean) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setClassMap(raw: string) {
    classDraft.value = raw
    try {
      settings.value = { ...settings.value, classes: parseButtonClasses(raw) }
      classError.value = ""
    } catch (error) {
      classError.value = error instanceof Error ? error.message : "Проверьте JSON."
    }
  }
  function onClick(event: MouseEvent) {
    clickCount.value++
    const target = event.currentTarget as HTMLElement
    lastClick.value = `${target.tagName.toLowerCase()} · button ${event.button} · detail ${event.detail}`
  }
  function onSubmit() {
    submitCount.value++
  }
  function onReset() {
    resetCount.value++
  }
  function focusButton() {
    rootComponent.value?.focus?.({ preventScroll: true })
    nextTick(() => (focused.value = document.activeElement === rootComponent.value?.buttonRef))
  }
  function blurButton() {
    rootComponent.value?.blur?.()
    nextTick(() => (focused.value = document.activeElement === rootComponent.value?.buttonRef))
  }
  function chooseSample(sample: Partial<ButtonProps>) {
    settings.value = { ...settings.value, ...sample }
    classDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
  }
  function reset() {
    settings.value = { ...props.scenario.initial }
    label.value = "Продолжить"
    startSlot.value = Boolean(props.scenario.startSlot)
    endSlot.value = Boolean(props.scenario.endSlot)
    classDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    classError.value = ""
    clickCount.value = 0
    submitCount.value = 0
    resetCount.value = 0
    lastClick.value = "—"
    focused.value = false
    revision.value++
  }
  function recreate() {
    revision.value++
  }
  function isSelectKey(key: Key): key is keyof typeof choices {
    return key in choices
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
    <form :key="revision" class="grid justify-items-start gap-4" @submit.prevent="onSubmit" @reset="onReset">
      <label
        v-if="scenario.id === 'type' || scenario.id === 'form-actions'"
        class="grid gap-1 text-xs text-neutral-500">
        Поле для проверки reset
        <input
          value="Черновик"
          class="rounded border border-neutral-300 px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <Button
        ref="rootComponent"
        v-bind="runtimeProps as any"
        :key="revision"
        v-on="{ click: onClick, focus: () => (focused = true), blur: () => (focused = false) }">
        <template v-if="startSlot && settings.type !== 'icon'" #start>
          <span class="rounded bg-emerald-100 px-1.5 py-0.5 text-xs text-emerald-900">NEW</span>
        </template>
        <template #default>
          <span>{{ label }}</span>
        </template>
        <template v-if="endSlot && settings.type !== 'icon'" #end>
          <span class="text-xs opacity-70">⌘↵</span>
        </template>
      </Button>
    </form>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
        <dt class="text-neutral-500">tag/type</dt>
        <dd>{{ settings.as ?? "button" }} · {{ settings.type ?? "button" }}</dd>
        <dt class="text-neutral-500">click</dt>
        <dd>{{ clickCount }} · {{ lastClick }}</dd>
        <dt class="text-neutral-500">submit/reset</dt>
        <dd>{{ submitCount }} / {{ resetCount }}</dd>
        <dt class="text-neutral-500">focus/blur</dt>
        <dd>{{ focused ? "в фокусе" : "не в фокусе" }}</dd>
        <dt class="text-neutral-500">ariaLabel</dt>
        <dd>{{ settings.ariaLabel ?? (settings.type === "icon" ? (settings.icon ?? "—") : "slot content") }}</dd>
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
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="focusButton">
        focus()
      </button>
      <button
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="blurButton">
        blur()
      </button>
    </template>
    <template #controls>
      <div v-for="key in scenario.keys" :key="key" class="min-w-0">
        <label v-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium">
          classes · JSON (`icon`, `loading`)
          <textarea
            :value="classDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClassMap(($event.target as HTMLTextAreaElement).value)" />
          <span v-if="classError" class="text-red-600">{{ classError }}</span>
        </label>
        <label v-else-if="key === 'disabled' || key === 'loading'" class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="setBoolean(key, ($event.target as HTMLInputElement).checked)" />
          {{ key }}
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium">
          {{ key }}
          <select
            v-if="isSelectKey(key)"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option value="">По умолчанию</option>
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
          <input
            v-else
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="setText(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <label class="grid gap-1.5 text-xs font-medium">
        default slot
        <input
          v-model="label"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <label class="flex items-center gap-2 text-sm">
        <input v-model="startSlot" type="checkbox" />
        slot start
      </label>
      <label class="flex items-center gap-2 text-sm">
        <input v-model="endSlot" type="checkbox" />
        slot end
      </label>
    </template>
  </TestSection>
</template>
