<script setup lang="ts">
  import { computed, ref } from "vue"
  import Loading from "fishtvue/loading"
  import type { LoadingExpose, LoadingProps } from "fishtvue/loading"
  import TestSection from "./TestSection.vue"
  import { choices, parseClasses, type Key, type Placement, type Scenario } from "@playground/testing/loading"

  const emit = defineEmits<{ "toggle-reduced-motion": [value: boolean] }>()
  const props = defineProps<{ scenario: Scenario; eager: boolean; reducedMotion: boolean }>()
  const settings = ref<LoadingProps>(cloneSettings(props.scenario.initial))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const pending = ref(true)
  const placement = ref<Placement>("inline")
  const label = ref("Синхронизация данных")
  const loading = ref<LoadingExpose>()
  const error = ref("")
  const changed = computed(
    () =>
      JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial) ||
      !pending.value ||
      placement.value !== "inline" ||
      label.value !== "Синхронизация данных"
  )

  function cloneSettings(value: LoadingProps): LoadingProps {
    return JSON.parse(JSON.stringify(value)) as LoadingProps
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
  function chooseSample(sample: Partial<LoadingProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    error.value = ""
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    classesDraft.value = JSON.stringify(props.scenario.initial.classes ?? {}, null, 2)
    pending.value = true
    placement.value = "inline"
    label.value = "Синхронизация данных"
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
    <div class="grid gap-4">
      <label class="flex items-center gap-2 text-sm"
        ><input v-model="pending" type="checkbox" />Имитировать ожидание</label
      >
      <div
        v-if="placement === 'inline'"
        class="min-h-16 rounded-lg border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
        <div class="flex min-h-8 items-center gap-3">
          <Loading v-if="pending" ref="loading" v-bind="settings" />
          <span>{{ pending ? label : "Готово" }}</span>
        </div>
      </div>
      <div
        v-else
        class="grid min-h-32 place-items-center rounded-lg border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
        <div class="grid justify-items-center gap-2 text-center">
          <Loading v-if="pending" ref="loading" v-bind="settings" />
          <span>{{ pending ? label : "Готово" }}</span>
        </div>
      </div>
      <p class="text-xs text-neutral-500">
        Родитель управляет видимостью индикатора. Loading сам не задаёт overlay или позицию.
      </p>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">type</dt>
        <dd>{{ loading?.type ?? settings.type ?? "simple" }}</dd>
        <dt class="text-neutral-500">size</dt>
        <dd>{{ loading?.size ?? settings.size ?? 20 }} px</dd>
        <dt class="text-neutral-500">animationDuration</dt>
        <dd>{{ loading?.animationDuration ?? settings.animationDuration ?? 1500 }} ms</dd>
        <dt class="text-neutral-500">color</dt>
        <dd>{{ loading?.color ?? settings.color ?? "currentColor" }}</dd>
        <dt class="text-neutral-500">classLoading</dt>
        <dd class="break-all">{{ loading?.classLoading ?? "—" }}</dd>
        <dt class="text-neutral-500">aria</dt>
        <dd>role=status · aria-live=polite · {{ reducedMotion ? "reduced motion" : "animation" }}</dd>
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
        >Состояние host
        <select
          v-model="pending"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950">
          <option :value="true">Ожидание</option>
          <option :value="false">Завершено</option>
        </select>
      </label>
      <label class="grid gap-1.5 text-xs font-medium"
        >Размещение родителя
        <select
          v-model="placement"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950">
          <option value="inline">В строке</option>
          <option value="centered">По центру блока</option>
        </select>
      </label>
      <label class="grid gap-1.5 text-xs font-medium"
        >Подпись host
        <input
          v-model="label"
          type="text"
          class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950" />
      </label>
      <template v-for="key in scenario.keys" :key="key">
        <label v-if="key === 'classes'" class="grid gap-1.5 text-xs font-medium"
          >classes · JSON
          <textarea
            :value="classesDraft"
            rows="4"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setClasses(($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label v-else-if="key === 'type'" class="grid gap-1.5 text-xs font-medium"
          >type
          <select
            :value="settings.type ?? 'simple'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.type" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'color'" class="grid gap-1.5 text-xs font-medium"
          >color
          <select
            :value="settings.color ?? 'currentColor'"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="update(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices.color" :key="option" :value="option">{{ option }}</option>
          </select>
        </label>
        <label v-else-if="key === 'animationDuration' || key === 'size'" class="grid gap-1.5 text-xs font-medium"
          >{{ key }} · {{ key === "size" ? "px" : "ms" }}
          <input
            type="number"
            min="0"
            :step="key === 'size' ? 1 : 100"
            :value="settings[key] ?? (key === 'size' ? 20 : 1500)"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @input="update(key, Number(($event.target as HTMLInputElement).value))" />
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
      <label class="flex items-center gap-2 text-xs"
        ><input
          type="checkbox"
          :checked="reducedMotion"
          @change="emit('toggle-reduced-motion', ($event.target as HTMLInputElement).checked)" />Эмулировать
        prefers-reduced-motion</label
      >
      <p class="text-xs text-neutral-500">
        Системная настройка эмулируется на уровне этой страницы и переключает компонент на статичный simple-loader.
      </p>
      <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
    </template>
  </TestSection>
</template>
