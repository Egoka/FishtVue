<script setup lang="ts">
  import { computed, ref } from "vue"
  import Menu from "fishtvue/menu"
  import type { MenuProps } from "fishtvue/menu"
  import TestSection from "./TestSection.vue"
  import { choices, groups, parseClasses, parseGroups, type Key, type Scenario } from "@playground/testing/menu"

  const props = defineProps<{ scenario: Scenario; eager: boolean }>()
  const settings = ref<MenuProps>(cloneSettings(props.scenario.initial))
  const groupsDraft = ref(JSON.stringify(props.scenario.initial.groups ?? [], null, 2))
  const classesDraft = ref(JSON.stringify(props.scenario.initial.classes ?? {}, null, 2))
  const separatorDraft = ref(JSON.stringify(props.scenario.initial.separator ?? {}, null, 2))
  const windowDraft = ref(JSON.stringify(props.scenario.initial.fixWindowProps ?? {}, null, 2))
  const error = ref("")
  const useTitleSlot = ref(false)
  const useItemSlot = ref(false)
  const useInfoSlot = ref(false)
  const useFooterSlot = ref(false)
  const eventCount = ref(0)
  const lastEvent = ref("—")
  const selectedLabel = ref("—")
  const changed = computed(() => JSON.stringify(settings.value) !== JSON.stringify(props.scenario.initial))
  const itemCount = computed(
    () => settings.value.groups?.reduce((total, group) => total + (group.items?.length ?? 0), 0) ?? 0
  )

  function cloneSettings(value: MenuProps): MenuProps {
    return JSON.parse(JSON.stringify(value)) as MenuProps
  }
  function update(key: Key, value: unknown) {
    settings.value = { ...settings.value, [key]: value }
  }
  function setText(key: Key, value: string) {
    if (key === "width" || key === "height") update(key, value || undefined)
    else update(key, value)
  }
  function setJson(key: Key, raw: string) {
    const draft =
      key === "groups"
        ? groupsDraft
        : key === "classes"
          ? classesDraft
          : key === "separator"
            ? separatorDraft
            : windowDraft
    draft.value = raw
    try {
      const parsed = key === "groups" ? parseGroups(raw) : key === "classes" ? parseClasses(raw) : JSON.parse(raw)
      update(key, parsed)
      error.value = ""
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : "Проверьте JSON."
    }
  }
  function chooseSample(sample: Partial<MenuProps>) {
    settings.value = cloneSettings({ ...settings.value, ...sample })
    syncDrafts()
    error.value = ""
  }
  function syncDrafts() {
    groupsDraft.value = JSON.stringify(settings.value.groups ?? [], null, 2)
    classesDraft.value = JSON.stringify(settings.value.classes ?? {}, null, 2)
    separatorDraft.value = JSON.stringify(settings.value.separator ?? {}, null, 2)
    windowDraft.value = JSON.stringify(settings.value.fixWindowProps ?? {}, null, 2)
  }
  function reset() {
    settings.value = cloneSettings(props.scenario.initial)
    syncDrafts()
    useTitleSlot.value = useItemSlot.value = useInfoSlot.value = useFooterSlot.value = false
    eventCount.value = 0
    lastEvent.value = selectedLabel.value = "—"
    error.value = ""
  }
  function onMenuEvent(name: string, _event: MouseEvent | TouchEvent, item: { title?: string }) {
    eventCount.value++
    lastEvent.value = `${name} · ${item.title ?? "без названия"}`
    if (name === "item-click" && settings.value.selected) selectedLabel.value = item.title ?? "без названия"
  }
  const eventHandlers = {
    "item-active": (_event: MouseEvent | TouchEvent, item: { title?: string }) =>
      onMenuEvent("item-active", _event, item),
    "item-inactive": (_event: MouseEvent | TouchEvent, item: { title?: string }) =>
      onMenuEvent("item-inactive", _event, item),
    "item-click": (_event: MouseEvent | TouchEvent, item: { title?: string }) => onMenuEvent("item-click", _event, item)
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
        <label class="flex items-center gap-1.5"><input v-model="useTitleSlot" type="checkbox" /> title slot</label>
        <label class="flex items-center gap-1.5"><input v-model="useItemSlot" type="checkbox" /> item slot</label>
        <label class="flex items-center gap-1.5"><input v-model="useInfoSlot" type="checkbox" /> item-info slot</label>
        <label class="flex items-center gap-1.5"><input v-model="useFooterSlot" type="checkbox" /> footer slot</label>
      </div>
      <div class="min-h-24 rounded-lg border border-slate-200 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-950">
        <Menu v-bind="settings" v-on="eventHandlers">
          <template v-if="useTitleSlot" #title="{ title }"
            ><span class="flex items-center gap-2"
              >{{ title }}
              <small class="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-900">custom title</small></span
            ></template
          >
          <template v-if="useItemSlot" #item="{ data }"
            ><span class="flex min-w-36 items-center gap-2"
              ><span class="text-emerald-700">{{ data.title?.slice(0, 1) }}</span
              ><strong>{{ data.title }}</strong
              ><span v-if="data.isSelected" class="ms-auto text-xs">✓</span></span
            ></template
          >
          <template v-if="useInfoSlot" #item-info="{ info }"
            ><span class="rounded bg-sky-100 px-1.5 py-0.5 text-sky-900">{{ info }}</span></template
          >
          <template v-if="useFooterSlot" #footer
            ><div class="border-t border-slate-200 px-2 py-2 text-xs text-slate-500">
              Footer slot · {{ itemCount }} пунктов
            </div></template
          >
        </Menu>
        <p v-if="!itemCount" class="p-4 text-sm text-slate-500">Нет пунктов. Добавьте группу через JSON-редактор.</p>
      </div>
    </div>
    <template #result>
      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
        <dt class="text-neutral-500">Пункты</dt>
        <dd>{{ itemCount }}</dd>
        <dt class="text-neutral-500">Режим</dt>
        <dd>{{ settings.mode ?? "по умолчанию" }} · {{ settings.orientation ?? "vertical" }}</dd>
        <dt class="text-neutral-500">Выбрано</dt>
        <dd>{{ selectedLabel }}</dd>
        <dt class="text-neutral-500">События</dt>
        <dd>{{ eventCount }} · {{ lastEvent }}</dd>
        <dt class="text-neutral-500">Slots</dt>
        <dd>
          {{
            [useTitleSlot && "title", useItemSlot && "item", useInfoSlot && "item-info", useFooterSlot && "footer"]
              .filter(Boolean)
              .join(", ") || "default"
          }}
        </dd>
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
          v-if="key === 'groups' || key === 'classes' || key === 'separator' || key === 'fixWindowProps'"
          class="grid gap-1.5 text-xs font-medium"
          >{{ key }} · JSON
          <textarea
            :value="
              key === 'groups'
                ? groupsDraft
                : key === 'classes'
                  ? classesDraft
                  : key === 'separator'
                    ? separatorDraft
                    : windowDraft
            "
            rows="key === 'groups' ? 8 : 5"
            spellcheck="false"
            class="w-full rounded-lg border border-neutral-300 bg-white p-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-950"
            @input="setJson(key, ($event.target as HTMLTextAreaElement).value)" />
        </label>
        <label
          v-else-if="key === 'selected' || key === 'firstLetter' || key === 'onlyIcons'"
          class="flex items-center gap-2 text-sm"
          ><input
            type="checkbox"
            :checked="Boolean(settings[key])"
            @change="update(key, ($event.target as HTMLInputElement).checked)" />{{ key }}</label
        >
        <label v-else-if="key in choices" class="grid gap-1.5 text-xs font-medium"
          >{{ key }}
          <select
            :value="String(settings[key] ?? '')"
            class="rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
            @change="setText(key, ($event.target as HTMLSelectElement).value)">
            <option v-for="option in choices[key as keyof typeof choices]" :key="option" :value="option">
              {{ option || "auto" }}
            </option>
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
      <p class="text-xs text-neutral-500">
        В фокусе меню используйте стрелки, Home/End, Enter/Space и Escape. Подменю поддерживает hover и клавиатурное
        открытие.
      </p>
    </template>
  </TestSection>
</template>
