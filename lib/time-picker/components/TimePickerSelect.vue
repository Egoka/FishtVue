<script setup lang="ts">
  import { nextTick, ref, useId } from "vue"
  import FixWindow from "fishtvue/fixwindow/FixWindow.vue"
  import Icons from "fishtvue/icons/Icons.vue"
  const props = defineProps<{
    label: string
    value: number
    values: number[]
    disabled: boolean
    format: (n: number) => string
    buttonStyle: string
    optionStyle: string
    selectedStyle: string
    listStyle: string
  }>()
  const emit = defineEmits<{ select: [value: number] }>()
  const open = ref(false)
  const index = ref(0)
  const list = ref<HTMLElement>()
  const button = ref<HTMLButtonElement>()
  const id = useId()
  function reveal() {
    void nextTick(() => list.value?.children[index.value]?.scrollIntoView?.({ block: "nearest" }))
  }
  function toggle() {
    open.value = !open.value
    index.value = Math.max(0, props.values.indexOf(props.value))
    if (open.value) reveal()
  }
  function choose(n: number) {
    open.value = false
    emit("select", n)
    button.value?.focus()
  }
  function chooseCurrent() {
    const value = props.values[index.value]
    if (value !== undefined) choose(value)
    else open.value = false
  }
  function key(event: KeyboardEvent) {
    if (event.key === "Tab") {
      open.value = false
      return
    }
    if (event.key === "Escape" && open.value) {
      event.stopPropagation()
      open.value = false
      return
    }
    if (!["ArrowUp", "ArrowDown", "Home", "End", "Enter", " "].includes(event.key)) return
    event.preventDefault()
    if (event.key === "Enter" || event.key === " ") {
      if (open.value) chooseCurrent()
      else toggle()
      return
    }
    const length = props.values.length
    const current = open.value ? index.value : props.values.indexOf(props.value)
    const direction = event.key === "ArrowUp" ? -1 : 1
    if (!length) return
    if (!open.value && current < 0 && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      const next =
        event.key === "ArrowUp"
          ? (props.values.find((n) => n > props.value) ?? props.values[0])
          : (props.values.findLast((n) => n < props.value) ?? props.values[length - 1])
      if (next !== undefined) choose(next)
      return
    }
    index.value =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? length - 1
          : (current + (open.value ? direction : -direction) + length) % length
    if (open.value) reveal()
    else chooseCurrent()
  }
</script>
<template>
  <div>
    <button
      type="button"
      ref="button"
      role="combobox"
      :aria-label="label"
      :aria-expanded="open"
      :aria-invalid="!values.includes(value)"
      :aria-controls="id"
      :aria-activedescendant="open ? id + '-' + index : undefined"
      :disabled="disabled || !values.length"
      :class="buttonStyle"
      @click="toggle"
      @keydown="key">
      {{ format(value) }}<Icons type="ChevronDown" class="size-3" />
    </button>
    <FixWindow
      :model-value="open"
      :el="button"
      event-open="none"
      event-close="click"
      position="bottom"
      :ariaLabel="label"
      @close="open = false">
      <div v-if="open" :id="id" role="listbox" ref="list" :aria-label="label" :class="listStyle" @mousedown.prevent>
        <div
          v-for="(n, i) in values"
          :id="id + '-' + i"
          :key="n"
          role="option"
          data-time-picker-option
          :aria-selected="n === value"
          :class="i === index ? selectedStyle : optionStyle"
          @mouseenter="index = i"
          @click="choose(n)">
          {{ format(n) }}
        </div>
      </div>
    </FixWindow>
  </div>
</template>
