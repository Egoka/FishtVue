<script lang="ts">
  import type { InputProps } from "#fishtvue/input"
  import type { SelectProps } from "#fishtvue/select"
  import type { SwitchProps } from "#fishtvue/switch"
  import type { TextareaProps } from "#fishtvue/textarea"

  type BaseOption = { nameComp: string }
  type OptionInput = BaseOption & { typeComp: "input" } & InputProps
  type OptionSelect = BaseOption & { typeComp: "select" } & SelectProps
  type OptionSwitch = BaseOption & { typeComp: "switch" } & SwitchProps
  type OptionTextarea = BaseOption & { typeComp: "textarea" } & TextareaProps
  export type DemoOption = OptionInput | OptionSelect | OptionSwitch | OptionTextarea
  export type DemoEmits = {
    (event: "update:modelValue", payload: any): void
  }
</script>

<script setup lang="ts">
  import { cn } from "#imports"
  import { ref, watch } from "vue"
  import { getDemoHighlighter } from "~/utils/demoHighlighter"
  import { isClient, useClipboard, useElementSize } from "@vueuse/core"
  import { useI18n } from "vue-i18n"
  import { generateExample } from "~/utils/generateExample"
  const { t, locale } = useI18n()
  const props = defineProps<{
    modelValue: any
    title?: string
    options: DemoOption[]
    class?: string
    classDemo?: string
  }>()
  const emit = defineEmits<DemoEmits>()
  const colorMode = useColorMode()
  // Стили
  const classes = ref({
    root:
      "rounded-sm w-full relative my-4 " +
      "border border-dashed border-neutral-200 dark:border-neutral-700 " +
      "bg-neutral-50/70 dark:bg-neutral-800/70",
    demo:
      "flex justify-center items-center overflow-auto px-2 py-6 gap-4 w-full min-h-40 min-w-0 " +
      "rounded-sm border border-neutral-200 dark:border-neutral-700 " +
      "text-neutral-950/5 dark:text-neutral-50/5 bg-[size:10px_10px] bg-fixed bg-[image:repeating-linear-gradient(315deg,currentColor_0,currentColor_1px,_transparent_0,_transparent_50%)]",
    title: "font-asap font-bold text-neutral-600 dark:text-neutral-300",
    blockBorder: "rounded-sm border border-neutral-200 dark:border-neutral-700"
  })

  // Инициализация Shiki
  const highlighter = import.meta.client ? await getDemoHighlighter() : null

  const initialValues = { ...props.modelValue }
  const fieldKeys = ["base", "label", "help", "message", "before", "after", "animation"]
  const classKeys: Record<string, string[]> = {
    InputLayout: fieldKeys,
    Input: [...fieldKeys, "control", "passwordToggle"],
    Textarea: [...fieldKeys, "control"],
    Select: [...fieldKeys, "control", "list", "option", "mark"],
    Accordion: ["item", "title", "header", "panel", "content"],
    Alert: ["body", "title", "subtitle", "close", "icon", "content"],
    Badge: ["content", "close", "point"],
    Button: ["icon", "loading"],
    Dialog: ["content", "backdrop", "close"],
    FixWindow: ["content", "close"],
    Separator: ["segment", "segmentStart", "segmentEnd", "line", "lineStart", "lineEnd", "content"],
    Switch: ["control", "label", "help"]
  }

  function updateClass(key: string, value: unknown) {
    const classes = { ...props.modelValue.classes }
    if (value) classes[key] = value
    else delete classes[key]
    updateValue("classes", Object.keys(classes).length ? classes : undefined)
  }
  const generatedCode = ref("")
  const highlightedCode = ref("")
  const editor = ref<HTMLElement>()
  const { width } = useElementSize(editor)
  const narrow = computed(() => width.value < 720)
  const expanded = ref(false)

  function updateGeneratedCode() {
    generatedCode.value = generateExample(props.title ?? "Component", props.modelValue)
    if (isClient && highlighter) {
      const theme = colorMode.value === "light" ? "vitesse-light" : colorMode.value === "dark" ? "vitesse-dark" : ""
      highlightedCode.value = highlighter.codeToHtml(generatedCode.value, { lang: "vue", theme })
    }
  }

  watch(() => props.modelValue, updateGeneratedCode, { deep: true })

  watch(() => colorMode.value, updateGeneratedCode)

  onMounted(() => {
    updateGeneratedCode()
  })

  const clipboard = useClipboard()
  const copied = ref(false)
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  async function copy() {
    await clipboard.copy(generatedCode.value)
    if (timeoutId) clearTimeout(timeoutId)

    copied.value = true

    timeoutId = setTimeout(() => {
      copied.value = false
    }, 2000)
  }
  onUnmounted(() => {
    if (timeoutId) clearTimeout(timeoutId)
  })

  function updateValue(name: string, value: any) {
    emit("update:modelValue", { ...props.modelValue, [name]: value })
  }
</script>
<template>
  <div ref="editor" data-editor :data-narrow="narrow" :class="cn(classes.root, props.class)">
    <ClientOnly>
      <Split
        :panels="[
          { name: 'example', minSize: 42 },
          { name: 'options', size: 45, minSize: 42, maxSize: 58 }
        ]"
        units="percentages"
        class="relative min-h-60">
        <template #example>
          <div class="w-full min-w-0 p-2">
            <h3 :class="cn('px-2 py-3', classes.title)">{{ props.title ?? t("Component") }}</h3>
            <div data-editor-preview :class="cn(classes.demo, props.classDemo)">
              <slot />
            </div>
            <div :class="cn('mt-3 p-3 bg-white dark:bg-[#121212]', classes.blockBorder)">
              <div class="flex items-center justify-between gap-2">
                <button
                  v-if="narrow"
                  type="button"
                  class="py-2 font-semibold underline"
                  :aria-expanded="expanded"
                  @click="expanded = !expanded">
                  {{ t("Code") }} {{ expanded ? "−" : "+" }}
                </button>
                <span v-else :class="classes.title">{{ t("Code") }}</span>
                <button type="button" data-copy-example class="p-2 text-sm underline" @click="copy">
                  {{ copied ? "✓" : t("CopyCode") }}
                </button>
              </div>
              <div
                v-show="!narrow || expanded"
                class="shiki max-h-72 overflow-auto"
                data-example-code
                v-html="highlightedCode"></div>
            </div>
          </div>
        </template>
        <template #options>
          <div :class="cn('min-w-0 p-3', classes.blockBorder)">
            <div :class="cn('px-2 py-3', classes.title)">{{ t("Options") }}</div>
            <div class="flex flex-col gap-5 px-1 pb-4" :class="{ 'max-h-[70vh] overflow-auto': !narrow }">
              <button type="button" class="my-2 underline" @click="emit('update:modelValue', { ...initialValues })">
                {{ locale === "ru" ? "Сбросить настройки" : "Reset options" }}
              </button>
              <div v-for="option in options" :key="option.nameComp" :data-option="option.nameComp">
                <Input
                  v-if="option.typeComp === 'input'"
                  v-bind="option"
                  mode="filled"
                  autocomplete="off"
                  clearable
                  @update:modelValue="(value: any) => updateValue(option.nameComp, value)" />
                <Select
                  v-if="option.typeComp === 'select'"
                  v-bind="option"
                  mode="filled"
                  :searchable="false"
                  clearable
                  @update:modelValue="(value: any) => updateValue(option.nameComp, value)" />
                <Switch
                  v-if="option.typeComp === 'switch'"
                  v-bind="option"
                  switchingType="switch"
                  @update:modelValue="(value: any) => updateValue(option.nameComp, value)" />
                <Textarea
                  v-if="option.typeComp === 'textarea'"
                  v-bind="option"
                  mode="filled"
                  autocomplete="off"
                  clearable
                  @update:modelValue="(value: any) => updateValue(option.nameComp, value)" />
              </div>
              <details v-if="title && classKeys[title]" class="py-2">
                <summary class="cursor-pointer">classes</summary>
                <Input
                  v-for="key in classKeys[title]"
                  :key="key"
                  :label="key"
                  :model-value="modelValue.classes?.[key]"
                  clearable
                  @update:model-value="updateClass(key, $event)" />
              </details>
            </div>
          </div>
        </template>
      </Split>
    </ClientOnly>
  </div>
</template>
<style scoped>
  [data-editor-preview] {
    justify-content: safe center;
  }
  [data-option] {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  [data-option] :deep([data-switch-label]) {
    white-space: normal;
  }
  /* Оставляем экземпляры контролов смонтированными при изменении ширины. */
  [data-narrow="true"] :deep([data-split]) {
    display: block;
    height: auto !important;
  }
  [data-narrow="true"] :deep([data-split] > [data-split-item]) {
    width: 100% !important;
    height: auto !important;
    max-width: none !important;
    overflow: visible;
  }
  [data-narrow="true"] :deep([data-split] > [data-split-separator]) {
    display: none;
  }
  [data-example-code] :deep(pre) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  :deep(.shiki span.line) {
    line-height: 1.5;
  }

  :deep(.shiki span.line.highlight) {
    margin: 0 -16px;
    padding: 0 16px;
  }
</style>
