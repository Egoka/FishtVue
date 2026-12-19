<script setup lang="ts">
  import { computed, ref, watch } from "vue"
  import { useCalendarText } from "../composables/useCalendarText"
  import { shift, startMonth } from "../utils/calendarGrid"
  import { formatCalendarDate } from "fishtvue/utils/calendarHandler"
  import type Component from "fishtvue/component"
  const props = defineProps<{
    page: Date
    locale: string
    format: string
    overlaps: (start: Date, end: Date) => boolean
    picker: Component<"DatePicker">
  }>()
  const emit = defineEmits<{ pick: [date: Date]; close: [] }>()
  const t = useCalendarText(() => props.locale)
  const years = ref(false)
  const year = ref(props.page.getUTCFullYear())
  const base = computed(() => year.value - (year.value % 12))
  const title = computed(() => (years.value ? base.value + " – " + (base.value + 11) : String(year.value)))
  const choices = computed(() =>
    Array.from({ length: 12 }, (_, i) => {
      const date = startMonth(props.page)
      date.setUTCFullYear(years.value ? base.value + i : year.value, years.value ? 0 : i, 1)
      const last = shift(date, "month", years.value ? 12 : 1)
      const blocked = !props.overlaps(date, last)
      return {
        date,
        label: years.value ? String(base.value + i) : formatCalendarDate(date, props.format, props.locale, "UTC"),
        blocked,
        selected:
          date.getUTCFullYear() === props.page.getUTCFullYear() && (years.value || i === props.page.getUTCMonth())
      }
    })
  )
  function choose(date: Date) {
    if (years.value) {
      year.value = date.getUTCFullYear()
      years.value = false
    } else emit("pick", date)
  }
  function back() {
    if (years.value) years.value = false
    else emit("close")
  }
  const button = props.picker.setStyle(
    "px-2 py-2 rounded-md text-sm hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-40"
  )
  watch(
    () => props.page,
    (p) => (year.value = p.getUTCFullYear())
  )
</script>
<template>
  <div @keydown.esc.stop.prevent="back">
    <div :class="picker.setStyle('flex items-center justify-between mb-2')">
      <button type="button" :class="button" :aria-label="t('previous')" @click="year -= years ? 12 : 1">‹</button>
      <button type="button" :class="button" @click="years = !years">{{ title }}</button>
      <button type="button" :class="button" :aria-label="t('next')" @click="year += years ? 12 : 1">›</button>
    </div>
    <div :class="picker.setStyle('grid grid-cols-3 gap-1')">
      <button
        v-for="choice in choices"
        :key="choice.label"
        type="button"
        :disabled="choice.blocked"
        :class="choice.selected ? picker.setStyle('bg-theme-600 text-white rounded-md py-2 text-sm') : button"
        @click="choose(choice.date)">
        {{ choice.label }}
      </button>
    </div>
  </div>
</template>
