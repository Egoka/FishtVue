<script setup lang="ts">
  import { computed } from "vue"
  import type { CalendarDay, CalendarMarker, DatePickerClassKey } from "../DatePicker"
  import type { ClassesResolver } from "fishtvue/component/TypeComponent"
  import type Component from "fishtvue/component"
  const props = defineProps<{
    day: CalendarDay
    label: string
    tooltip?: string
    tab: number
    color: string
    rtl: boolean
    picker: Component<"DatePicker">
    cls: (...args: Parameters<ClassesResolver<DatePickerClassKey>["cls"]>) => string
  }>()
  const emit = defineEmits<{
    click: [event: MouseEvent]
    focus: [event: FocusEvent]
    blur: [event: FocusEvent]
    keydown: [event: KeyboardEvent]
    mouseenter: [event: MouseEvent]
    mouseleave: [event: MouseEvent]
  }>()
  const markers = computed(() => props.day.attributes)
  const decoration = computed(() => markers.value.findLast((attr) => attr.highlight))
  const highlight = computed(() => decoration.value?.highlight)
  const segment = computed(() => {
    const d = props.day
    if (d.inRange && !(d.rangeStart && d.rangeEnd)) return d.rangeStart ? "start" : d.rangeEnd ? "end" : "middle"
    return decoration.value?.segment
  })
  const content = computed(() => markers.value.findLast((attr) => attr.content)?.content)
  const style = computed(() => {
    const { day, cls, color } = props
    const attr = highlight.value
    const selected = day.selected && !day.disabled
    const fill = typeof attr === "object" ? attr.fill : undefined
    const accent = (typeof attr === "object" && attr.color) || color
    const text = content.value
    let state = "hover:bg-surface-100 dark:hover:bg-surface-800"
    if (day.disabled) state = "opacity-35 cursor-not-allowed"
    else if (segment.value && decoration.value?.segment && fill === "light")
      state = "text-" + accent + "-800 dark:text-" + accent + "-100"
    else if (day.preview && selected && !attr)
      state = "ring-1 ring-" + color + "-600 text-" + color + "-700 dark:text-" + color + "-300"
    else if (selected || attr) {
      if (fill === "outline" && segment.value) state = "text-" + accent + "-700 dark:text-" + accent + "-200"
      else if (fill === "outline") state = "ring-1 ring-" + accent + "-500"
      else if (fill === "light")
        state = "bg-" + accent + "-100 dark:bg-" + accent + "-900 text-" + accent + "-800 dark:text-" + accent + "-100"
      else state = "bg-" + accent + "-600 text-white font-semibold"
    } else if (day.today)
      state = "ring-1 ring-" + color + "-500 text-" + color + "-700 dark:text-" + color + "-300 font-semibold"
    else if (!day.currentMonth) state = "text-surface-400 dark:text-surface-600 " + state
    return cls(
      "dayContent",
      "relative flex items-center justify-center size-8 rounded-full leading-none motion-safe:transition-colors",
      state,
      typeof attr === "object" && attr.class,
      text?.color && "text-" + text.color + "-600",
      text?.class
    )
  })
  const stripe = computed(() => {
    const { day, color, rtl } = props
    const attr = highlight.value
    const custom = decoration.value?.segment
    const accent = (custom && typeof attr === "object" && attr.color) || color
    const fill = custom ? (typeof attr === "object" ? (attr.fill ?? "solid") : "solid") : "light"
    const left = segment.value === (rtl ? "end" : "start")
    const right = segment.value === (rtl ? "start" : "end")
    const bg =
      fill === "solid"
        ? "bg-" + accent + "-600"
        : fill === "outline"
          ? "border-y border-" + accent + "-500"
          : day.preview && !custom
            ? "bg-" + accent + "-50 dark:bg-" + accent + "-950"
            : "bg-" + accent + "-100 dark:bg-" + accent + "-900"
    return props.cls(
      "highlight",
      "absolute h-8 top-0 mt-0.5",
      custom ? "inset-x-0" : left ? "left-1/2 right-0" : right ? "left-0 right-1/2" : "left-0 right-0",
      custom && left && "rounded-l-full",
      custom && right && "rounded-r-full",
      fill === "outline" && left && "border-l",
      fill === "outline" && right && "border-r",
      bg
    )
  })
  function marker(kind: "dot" | "bar", item: boolean | CalendarMarker) {
    const custom = typeof item === "object" ? item : undefined
    return props.cls(
      kind,
      "rounded-full",
      kind === "dot" ? "size-1" : "h-1 w-3",
      props.day.selected && !props.day.preview ? "bg-white" : "bg-" + (custom?.color ?? props.color) + "-500",
      custom?.class
    )
  }
</script>
<template>
  <button
    type="button"
    data-date-picker-day
    @click="emit('click', $event)"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
    @keydown="emit('keydown', $event)"
    @mouseenter="emit('mouseenter', $event)"
    @mouseleave="emit('mouseleave', $event)"
    :data-date="day.id"
    :data-selected="day.selected"
    :data-disabled="day.disabled"
    :data-today="day.today"
    :data-in-range="day.inRange"
    :data-range-start="day.rangeStart"
    :data-range-end="day.rangeEnd"
    :data-preview="day.preview"
    :data-outside="!day.currentMonth"
    :aria-label="label"
    :aria-describedby="tooltip"
    :aria-disabled="day.disabled"
    :disabled="day.disabled"
    :aria-current="day.today ? 'date' : undefined"
    :tabindex="tab"
    :class="
      cls(
        'day',
        'relative flex h-9 w-full items-center justify-center text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:z-10 rounded-md'
      )
    ">
    <span v-if="segment" data-date-picker-highlight :class="stripe" />
    <span data-date-picker-day-content :class="style">
      <slot>{{ day.day }}</slot>
      <span v-if="markers.length" :class="picker.setStyle('absolute bottom-0.5 flex gap-0.5')">
        <template v-for="(attr, i) in markers" :key="attr.key ?? i">
          <span v-if="attr.dot" data-date-picker-dot :class="marker('dot', attr.dot)" />
          <span v-if="attr.bar" data-date-picker-bar :class="marker('bar', attr.bar)" />
        </template>
      </span>
    </span>
  </button>
</template>
