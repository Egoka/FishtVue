<script setup lang="ts">
  import { computed, nextTick, ref, watch } from "vue"
  import Dialog from "fishtvue/dialog"
  import type { DialogExpose, DialogProps } from "fishtvue/dialog"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseClasses, type Key, type Scenario } from "@playground/testing/dialog"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()

  function withScenarioIds(source: DialogProps): DialogProps {
    const result = { ...source }
    if (result.ariaLabelledby === "dialog-title") result.ariaLabelledby = `${props.scenario.id}-title`
    if (result.ariaDescribedby === "dialog-description") result.ariaDescribedby = `${props.scenario.id}-description`
    return result
  }

  const initial = withScenarioIds(props.scenario.initial)
  const settings = ref<DialogProps>({ ...initial, classes: initial.classes ? { ...initial.classes } : undefined })
  const dialog = ref<DialogExpose>()
  const trigger = ref<HTMLButtonElement>()
  const mountKey = ref(0)
  const showActions = ref(true)
  const showCustomBackground = ref(true)
  const classesDraft = ref(JSON.stringify(initial.classes ?? {}, null, 2))
  const error = ref("")
  const events = ref<string[]>([])
  const domRevision = ref(0)
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(initial) || !showActions.value || !showCustomBackground.value
  )

  const dialogDom = computed(() => {
    void domRevision.value
    if (typeof document === "undefined") return null
    const label = document.getElementById(`${props.scenario.id}-title`)
    const description = document.getElementById(`${props.scenario.id}-description`)
    const root = label?.closest<HTMLElement>("[data-dialog]") ?? description?.closest<HTMLElement>("[data-dialog]")
    return root
      ? {
          role: root.getAttribute("role"),
          modal: root.getAttribute("aria-modal"),
          label: root.getAttribute("aria-label"),
          labelledby: root.getAttribute("aria-labelledby"),
          describedby: root.getAttribute("aria-describedby"),
          focus: document.activeElement instanceof HTMLElement ? document.activeElement.outerHTML.slice(0, 100) : "—"
        }
      : null
  })

  watch(
    () => settings.value.modelValue,
    async () => {
      await nextTick()
      domRevision.value++
    },
    { flush: "post" }
  )

  function update(key: Key, value: unknown) {
    error.value = ""
    settings.value = { ...settings.value, [key]: value } as DialogProps
  }

  function setTeleport(value: string) {
    update("teleport", value === "inline" ? false : value)
  }

  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      update("classes", parseClasses(raw))
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте объект classes."
    }
  }

  function chooseSample(sample: Partial<DialogProps>) {
    settings.value = withScenarioIds({ ...settings.value, ...sample } as DialogProps)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }

  function reset() {
    settings.value = { ...initial, classes: initial.classes ? { ...initial.classes } : undefined }
    classesDraft.value = JSON.stringify(initial.classes ?? {}, null, 2)
    showActions.value = true
    showCustomBackground.value = true
    events.value = []
    error.value = ""
  }

  function recreate() {
    mountKey.value++
  }

  function onModelUpdate(value: boolean) {
    update("modelValue", value)
    events.value = [`update:modelValue → ${value}`, ...events.value].slice(0, 8)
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
      <div class="flex flex-wrap items-center gap-2">
        <button
          ref="trigger"
          type="button"
          class="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          @click="update('modelValue', true)">
          Открыть Dialog
        </button>
        <label class="flex items-center gap-2 text-xs"
          ><input v-model="showActions" type="checkbox" />Показывать действия в default slot</label
        >
        <label class="flex items-center gap-2 text-xs"
          ><input v-model="showCustomBackground" type="checkbox" />Пользовательский background slot</label
        >
      </div>
      <div class="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-neutral-700 dark:bg-neutral-950">
        <p>
          Состояние модели <strong>{{ settings.modelValue ? "open" : "closed" }}</strong>
        </p>
        <p v-if="dialogDom">
          DOM dialog: role={{ dialogDom.role }} · aria-modal={{ dialogDom.modal }} · aria-label={{
            dialogDom.label ?? "—"
          }}
          · aria-labelledby={{ dialogDom.labelledby ?? "—" }} · aria-describedby={{ dialogDom.describedby ?? "—" }}
        </p>
        <p v-else>DOM dialog закрыт</p>
        <p>
          Teleport: {{ settings.teleport === false ? "inline" : (settings.teleport ?? "body") }} · фокус
          {{ dialogDom?.focus ?? "—" }}
        </p>
        <p>События: {{ events.length ? events.join("; ") : "пока нет" }}</p>
      </div>
      <Dialog :key="mountKey" ref="dialog" v-bind="settings" v-on="{ 'update:modelValue': onModelUpdate }">
        <template #default="{ closeDialog }">
          <div class="grid gap-3">
            <header>
              <h2 :id="`${scenario.id}-title`" class="pr-10 text-lg font-semibold">
                Пример Dialog · {{ scenario.title }}
              </h2>
              <p :id="`${scenario.id}-description`" class="mt-1 text-sm text-slate-600 dark:text-neutral-400">
                Содержимое default slot. Измените props и проверьте поведение этой модалки.
              </p>
            </header>
            <label class="grid gap-1 text-sm"
              >Поле для проверки focus trap
              <input
                id="dialog-initial-focus"
                type="text"
                value="Фокус при открытии"
                class="rounded-lg border border-neutral-300 bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-950" />
            </label>
            <div v-if="showActions" class="flex flex-wrap gap-2">
              <button
                id="dialog-cancel"
                type="button"
                class="rounded-lg border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
                @click="closeDialog">
                Отмена через scoped slot
              </button>
              <button
                id="dialog-primary"
                type="button"
                class="rounded-lg bg-emerald-700 px-3 py-2 text-sm text-white"
                @click="closeDialog">
                Подтвердить и закрыть
              </button>
            </div>
            <p v-else class="text-sm">Действия скрыты. Закройте окно через Escape, подложку или close button.</p>
          </div>
        </template>
        <template #background>
          <div
            v-if="showCustomBackground"
            class="fixed inset-0 bg-indigo-950/20 backdrop-blur-[2px]"
            aria-hidden="true"></div>
          <div v-else class="fixed inset-0 bg-black/10" aria-hidden="true"></div>
        </template>
      </Dialog>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Resolved expose</dt>
        <dd>
          {{
            JSON.stringify({
              open: dialog?.isOpen,
              position: dialog?.position,
              size: dialog?.size,
              teleport: dialog?.teleport
            })
          }}
        </dd>
        <dt class="text-neutral-500">Фокус</dt>
        <dd>initialFocus → первый focusable → focus trap по Tab/Shift+Tab → returnFocus к кнопке открытия</dd>
        <dt class="text-neutral-500">Scoped API</dt>
        <dd>default slot получает closeDialog(); background slot заменяет backdrop</dd>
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
        <label
          v-if="
            key === 'modelValue' ||
            key === 'animated' ||
            key === 'closeButton' ||
            key === 'margin' ||
            key === 'closeOnBackdrop' ||
            key === 'returnFocus'
          "
          class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            :checked="settings[key] === true"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}
        </label>
        <label v-else-if="key === 'size' || key === 'position'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? (key === 'position' ? 'center' : 'md'))"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices[key]" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'teleport'" class="grid gap-1.5 text-xs font-medium"
          >teleport
          <select
            :value="settings.teleport === false ? 'inline' : String(settings.teleport ?? 'body')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setTeleport(($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.teleport" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="6"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <input
            type="text"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value)" />
        </label>
      </template>
      <p v-if="error" role="alert" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
