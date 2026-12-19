<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from "vue"
  import FixWindow from "fishtvue/fixwindow"
  import type { FixWindowExpose, FixWindowProps } from "fishtvue/fixwindow"
  import TestSection from "./TestSection.vue"
  import { choices, parseClasses, type Key, type Scenario } from "@playground/testing/fixwindow"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  function scopedProps(source: Partial<FixWindowProps>): Partial<FixWindowProps> {
    const result = { ...source }
    const id = (name: string) => `${props.scenario.id}-${name}`
    if (typeof result.el === "string")
      result.el = result.el
        .replace("#fixwindow-target-center", `#${id("target-center")}`)
        .replace("#fixwindow-target-bottom", `#${id("target-bottom")}`)
        .replace("#fixwindow-target-edge", `#${id("target-edge")}`)
    if (typeof result.scrollableEl === "string")
      result.scrollableEl = result.scrollableEl
        .replace("#fixwindow-scroll-area", `#${id("scroll-area")}`)
        .replace("#fixwindow-scroll-content", `#${id("scroll-content")}`)
    if (result.ariaLabelledby === "fixwindow-slot-title") result.ariaLabelledby = id("slot-title")
    if (result.ariaDescribedby === "fixwindow-slot-description") result.ariaDescribedby = id("slot-description")
    return result
  }
  const initial = scopedProps(props.scenario.initial) as FixWindowProps
  const settings = ref<FixWindowProps>({ ...initial, classes: initial.classes ? { ...initial.classes } : undefined })
  const ready = ref(false)
  const floating = ref<FixWindowExpose>()
  const mountKey = ref(0)
  const message = ref("")
  const classesDraft = ref(JSON.stringify(initial.classes ?? {}, null, 2))
  const events = ref<string[]>([])
  const revision = ref(0)
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(initial))
  const booleanKeys: Key[] = [
    "modelValue",
    "byCursor",
    "closeButton",
    "stopOpenPropagation",
    "focusTrap",
    "returnFocus"
  ]
  const numericKeys: Key[] = ["openDelay", "marginPx", "translatePx", "paddingWindow"]
  const componentSettings = computed(() => {
    const result = { ...settings.value }
    if (typeof result.el === "string") result.el = document.querySelector<HTMLElement>(result.el) ?? undefined
    if (typeof result.scrollableEl === "string")
      result.scrollableEl = document.querySelector<HTMLElement>(result.scrollableEl) ?? undefined
    return result
  })

  const floatingDom = computed(() => {
    void revision.value
    if (typeof document === "undefined") return null
    const root = document.getElementById(`${props.scenario.id}-slot-title`)?.closest<HTMLElement>("[data-fix-window]")
    if (!root) return null
    const rect = root.getBoundingClientRect()
    return {
      role: root.getAttribute("role"),
      ariaLabel: root.getAttribute("aria-label"),
      labelledby: root.getAttribute("aria-labelledby"),
      describedby: root.getAttribute("aria-describedby"),
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      target: floating.value?.element?.id || floating.value?.element?.tagName || "—"
    }
  })
  watch(
    () => settings.value.modelValue,
    async () => {
      await nextTick()
      revision.value++
    },
    { flush: "post" }
  )
  onMounted(async () => {
    await nextTick()
    ready.value = true
  })
  function update(key: Key, value: unknown) {
    message.value = ""
    settings.value = { ...settings.value, [key]: value } as FixWindowProps
    if (key === "el" || key === "scrollableEl")
      void nextTick(() => {
        mountKey.value++
      })
  }
  function setClasses(raw: string) {
    classesDraft.value = raw
    try {
      update("classes", parseClasses(raw))
    } catch (error) {
      message.value = error instanceof Error ? error.message : "Проверьте объект classes."
    }
  }
  function setTeleport(value: string) {
    update("teleport", value === "inline" ? false : value)
  }
  function chooseSample(sample: Partial<FixWindowProps>) {
    settings.value = { ...settings.value, ...scopedProps(sample) }
    if (sample.el || sample.scrollableEl) mountKey.value++
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    message.value = ""
  }
  function reset() {
    settings.value = { ...initial, classes: initial.classes ? { ...initial.classes } : undefined }
    mountKey.value++
    classesDraft.value = JSON.stringify(initial.classes ?? {}, null, 2)
    events.value = []
    message.value = ""
  }
  function recreate() {
    mountKey.value++
  }
  function onModelUpdate(value: boolean) {
    settings.value = { ...settings.value, modelValue: value }
    events.value = [`update:modelValue → ${value}`, ...events.value].slice(0, 10)
    revision.value++
  }
  function onOpen(event?: MouseEvent) {
    events.value = [`open → ${event?.type ?? "programmatic"}`, ...events.value].slice(0, 10)
    revision.value++
  }
  function onClose(event?: MouseEvent) {
    events.value = [`close → ${event?.type ?? "programmatic"}`, ...events.value].slice(0, 10)
    revision.value++
  }
  function open(event: MouseEvent) {
    floating.value?.open(event)
  }
  function close(event: MouseEvent) {
    floating.value?.close(event)
  }
  async function updatePosition() {
    floating.value?.updatePosition()
    await nextTick()
    revision.value++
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
      <div
        :id="`${scenario.id}-scroll-area`"
        class="relative max-h-56 overflow-auto rounded-lg border border-dashed border-slate-300 bg-white/80 p-3 dark:border-neutral-700 dark:bg-neutral-950/60">
        <div :id="`${scenario.id}-scroll-content`" class="relative min-h-64">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button
              :id="`${scenario.id}-target-center`"
              type="button"
              class="rounded-lg bg-emerald-700 px-3 py-2 text-sm text-white">
              Центральный trigger
            </button>
            <button
              :id="`${scenario.id}-target-edge`"
              type="button"
              class="absolute bottom-1 right-1 rounded-lg border border-emerald-700 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-200">
              Trigger у края
            </button>
          </div>
          <div class="absolute bottom-1 left-1/2 -translate-x-1/2">
            <button
              :id="`${scenario.id}-target-bottom`"
              type="button"
              class="rounded-lg border border-sky-700 px-3 py-2 text-sm">
              Нижний trigger
            </button>
          </div>
          <div class="absolute bottom-1 right-1 text-[10px] text-neutral-500">
            Прокрутите эту область, чтобы проверить scrollableEl
          </div>
        </div>
        <FixWindow
          v-if="ready"
          :key="mountKey"
          ref="floating"
          v-bind="componentSettings"
          v-on="{ 'update:modelValue': onModelUpdate, open: onOpen, close: onClose }">
          <div class="grid min-w-48 gap-2 p-2">
            <h4 :id="`${scenario.id}-slot-title`" class="font-semibold">FixWindow · {{ scenario.title }}</h4>
            <p :id="`${scenario.id}-slot-description`" class="text-xs text-neutral-600 dark:text-neutral-300">
              Содержимое default slot. Координаты обновляются при открытии и изменении позиции.
            </p>
            <label class="grid gap-1 text-xs"
              >Тестовый элемент для фокуса<input
                v-bind="{ 'data-fixwindow-focus': '' }"
                class="rounded border border-neutral-300 px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                value="Поле внутри окна"
            /></label>
            <div class="flex gap-2">
              <button type="button" class="rounded border px-2 py-1 text-xs" @click="close">Закрыть</button
              ><button
                type="button"
                class="rounded bg-emerald-700 px-2 py-1 text-xs text-white"
                @click="updatePosition">
                Пересчитать позицию
              </button>
            </div>
          </div>
        </FixWindow>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="rounded border px-3 py-1.5 text-xs" @click="open">open(event)</button
        ><button type="button" class="rounded border px-3 py-1.5 text-xs" @click="close">close(event)</button
        ><button type="button" class="rounded border px-3 py-1.5 text-xs" @click="updatePosition">
          updatePosition()</button
        ><button type="button" class="rounded border px-3 py-1.5 text-xs" @click="floating?.focusFirst()">
          focusFirst()
        </button>
      </div>
      <div
        class="grid gap-1 rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-neutral-700 dark:bg-neutral-950">
        <p>
          Модель <strong>{{ settings.modelValue ? "open" : "closed" }}</strong> · expose isOpen={{ floating?.isOpen }} ·
          позиция {{ settings.position ?? "top" }} · CSS {{ settings.strategy ?? "fixed" }}
        </p>
        <p v-if="floatingDom">DOM {{ JSON.stringify(floatingDom) }}</p>
        <p v-else>Popover закрыт</p>
        <p>
          expose x/y={{ floating?.x ?? "auto" }} / {{ floating?.y ?? "auto" }} · trigger={{
            floating?.triggerEl?.id ?? "—"
          }}
          · delay={{ floating?.openDelay ?? 0 }} ms
        </p>
        <p aria-live="polite">События {{ events.length ? events.join(" · ") : "пока нет" }}</p>
      </div>
    </div>
    <template #result
      ><dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Target</dt>
        <dd>
          {{ String(settings.el ?? "родитель компонента") }} · scrollableEl={{ String(settings.scrollableEl ?? "—") }}
        </dd>
        <dt class="text-neutral-500">Resolved expose</dt>
        <dd>
          {{
            JSON.stringify({
              open: floating?.isOpen,
              x: floating?.x,
              y: floating?.y,
              position: floating?.position,
              eventOpen: floating?.eventOpen,
              eventClose: floating?.eventClose,
              element: floating?.element?.id
            })
          }}
        </dd>
        <dt class="text-neutral-500">Управление</dt>
        <dd>
          open(event), close(event), updatePosition(), focusFirst() · Escape закрывает окно, если eventClose не none
        </dd>
      </dl></template
    >
    <template #samples
      ><button
        v-for="(sample, index) in scenario.samples"
        :key="index"
        type="button"
        class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        @click="chooseSample(sample)">
        Пример {{ index + 1 }}
      </button></template
    >
    <template #controls>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="booleanKeys.includes(key)" class="flex items-center gap-2 text-sm"
          ><input
            type="checkbox"
            :checked="settings[key] === true"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}</label
        >
        <label v-else-if="numericKeys.includes(key)" class="grid gap-1.5 text-xs font-medium"
          >{{ key }} · px/ms<input
            type="number"
            min="0"
            max="2000"
            :value="Number(settings[key] ?? 0)"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, Number(($event.target as HTMLInputElement).value))"
        /></label>
        <label v-else-if="key in choices" class="grid gap-1.5 text-xs font-medium"
          >{{ key
          }}<select
            :value="
              key === 'teleport'
                ? settings.teleport === false
                  ? 'inline'
                  : String(settings.teleport ?? 'inline')
                : String(settings[key] ?? choices[key as keyof typeof choices]?.[0])
            "
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="
              key === 'teleport'
                ? setTeleport(($event.target as HTMLSelectElement).value)
                : update(
                    key,
                    scopedProps({ [key]: ($event.target as HTMLSelectElement).value } as Partial<FixWindowProps>)[key]
                  )
            ">
            <option
              v-for="option in choices[key as keyof typeof choices]"
              :key="option"
              :value="
                key === 'el' || key === 'scrollableEl'
                  ? (scopedProps({ [key]: option } as Partial<FixWindowProps>)[key] as string)
                  : option
              ">
              {{ option }}
            </option>
          </select></label
        >
        <label v-else-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON<textarea
            :value="classesDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else class="grid gap-1.5 text-xs font-medium"
          >{{ key
          }}<input
            type="text"
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, ($event.target as HTMLInputElement).value || undefined)"
        /></label>
      </template>
      <p v-if="message" role="alert" class="text-xs text-red-600">{{ message }}</p>
    </template>
  </TestSection>
</template>
