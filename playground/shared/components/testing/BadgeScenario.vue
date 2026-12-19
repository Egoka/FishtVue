<script setup lang="ts">
  import { computed, ref } from "vue"
  import Badge from "fishtvue/badge"
  import type { BadgeExpose, BadgeProps } from "fishtvue/badge"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseClasses, type Key, type Scenario } from "@playground/testing/badge"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<BadgeProps>(cloneSettings(props.scenario.initial))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const badgeText = ref("Unread messages")
  const richSlot = ref(props.scenario.id === "rich-slot")
  const rtl = ref(props.scenario.id === "rtl")
  const removeOnClose = ref(props.scenario.id === "removable")
  const removed = ref(false)
  const eventCount = ref(0)
  const lastEvent = ref("—")
  const error = ref("")
  const badge = ref<BadgeExpose>()
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      removed.value ||
      badgeText.value !== "Unread messages"
  )

  function cloneSettings(value: BadgeProps): BadgeProps {
    return JSON.parse(JSON.stringify(value)) as BadgeProps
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
  function chooseSample(sample: Partial<BadgeProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    removed.value = false
    error.value = ""
  }
  function onClose() {
    eventCount.value++
    lastEvent.value = "close"
    if (removeOnClose.value) removed.value = true
  }
  const eventHandlers = { close: onClose }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    badgeText.value = "Unread messages"
    richSlot.value = props.scenario.id === "rich-slot"
    rtl.value = props.scenario.id === "rtl"
    removeOnClose.value = props.scenario.id === "removable"
    removed.value = false
    eventCount.value = 0
    lastEvent.value = "—"
    error.value = ""
  }
  function restore() {
    removed.value = false
  }
  function deleteByMethod() {
    badge.value?.deleteBadge()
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
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        <label class="flex items-center gap-1.5"
          ><input v-model="richSlot" type="checkbox" /> составной default slot</label
        >
        <label class="flex items-center gap-1.5"><input v-model="rtl" type="checkbox" /> dir=rtl</label>
        <label class="flex items-center gap-1.5"
          ><input v-model="removeOnClose" type="checkbox" /> удалять в родителе по close</label
        >
      </div>
      <div
        :dir="rtl ? 'rtl' : 'ltr'"
        class="min-h-24 rounded-lg border border-slate-200 bg-white p-5 dark:border-neutral-700 dark:bg-neutral-950">
        <Badge v-if="!removed" ref="badge" v-bind="settings" v-on="eventHandlers">
          <template v-if="richSlot"
            ><span class="inline-flex items-center gap-1"
              ><strong>{{ badgeText }}</strong
              ><span class="rounded bg-white/70 px-1 text-[10px] text-slate-700">live</span></span
            ></template
          >
          <template v-else>{{ badgeText }}</template>
        </Badge>
        <p v-else class="text-sm text-slate-500">Родитель скрыл Badge после close.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          @click="deleteByMethod">
          deleteBadge()
        </button>
        <button
          v-if="removed"
          type="button"
          class="rounded-lg border border-emerald-700 px-3 py-1.5 text-xs text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
          @click="restore">
          Показать снова
        </button>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">variant</dt>
        <dd>{{ badge?.variant ?? settings.variant }}</dd>
        <dt class="text-neutral-500">point</dt>
        <dd>{{ badge?.isPoint ?? settings.point ?? false }}</dd>
        <dt class="text-neutral-500">closeButton</dt>
        <dd>{{ badge?.isCloseButton ?? settings.closeButton ?? false }}</dd>
        <dt class="text-neutral-500">Событие</dt>
        <dd>{{ eventCount }} · {{ lastEvent }}</dd>
        <dt class="text-neutral-500">Родитель</dt>
        <dd>{{ removed ? "скрыл Badge" : removeOnClose ? "скроет после close" : "оставляет Badge" }}</dd>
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
      <label class="grid gap-1.5 text-xs font-medium"
        >Содержимое default slot
        <input
          v-model="badgeText"
          type="text"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="5"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'point' || key === 'closeButton'" class="flex items-center gap-2 text-sm"
          ><input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}</label
        >
        <label v-else-if="key === 'variant'" class="grid gap-1.5 text-xs font-medium"
          >variant
          <select
            :value="settings.variant ?? 'primary'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.variant" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >class
          <input
            type="text"
            :value="String(settings.class ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
      <p class="text-xs text-neutral-500">
        Компонент эмитит close, но не удаляет себя. Выберите поведение родителя переключателем выше.
      </p>
    </template>
  </TestSection>
</template>
