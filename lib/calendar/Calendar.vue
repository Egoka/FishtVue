<script setup lang="ts">
  import { computed, inject, ref, nextTick, onMounted, onBeforeUnmount, useId, watch } from "vue"
  import Component from "fishtvue/component"
  import { FishtVueSymbol, getLocaleMetadata } from "fishtvue/config"
  import InputLayout from "fishtvue/inputlayout/InputLayout.vue"
  import FixWindow from "fishtvue/fixwindow/FixWindow.vue"
  import Icons from "fishtvue/icons/Icons.vue"
  import DatePicker from "fishtvue/date-picker/DatePicker.vue"
  import TimePicker from "fishtvue/time-picker/TimePicker.vue"
  import type { DatePickerBaseProps, DatePickerExpose } from "fishtvue/date-picker"
  import type { TimePickerExpose } from "fishtvue/time-picker"
  import type { InputLayoutExpose } from "fishtvue/inputlayout"
  import type {
    CalendarBaseProps,
    CalendarEmits,
    CalendarValue,
    CalendarRange,
    CalendarClassKey,
    CalendarTimeOptions,
    CalendarView
  } from "./Calendar"
  import { useCalendarText } from "../date-picker/composables/useCalendarText"
  import { useDateSelection } from "../date-picker/composables/useDateSelection"
  import { formatCalendarDate, hour12, mergeOptions, validZone } from "fishtvue/utils/calendarHandler"
  import { mergeClasses } from "fishtvue/utils/tailwindHandler"
  const props = withDefaults(defineProps<CalendarBaseProps>(), {
    disabled: undefined,
    required: undefined,
    timeHeader: undefined,
    expanded: undefined,
    trimWeeks: undefined,
    navigation: undefined,
    swipe: undefined,
    weekNumbers: undefined,
    isoWeekNumbers: undefined,
    bordered: undefined,
    transparent: undefined,
    autoFocus: undefined,
    closeOnSelect: undefined,
    invalid: undefined,
    loading: undefined,
    clearable: undefined
  })
  const emit = defineEmits<CalendarEmits>()
  const calendar = new Component<"Calendar">()
  const config = inject(FishtVueSymbol, undefined)
  const defaults = calendar.getOptions()
  const { cls, raw } = calendar.resolveClasses<CalendarClassKey>(props)
  const control = ref<HTMLButtonElement>()
  const layout = ref<InputLayoutExpose>()
  const componentCalendar = computed(() => layout.value?.inputBody)
  const datePicker = ref<DatePickerExpose>()
  const timePicker = ref<TimePickerExpose>()
  const id = "calendar-popup-" + useId()
  const opened = ref(false)
  const focused = ref(false)
  const options = computed(() => {
    const nested = config?.config.componentsOptions
    const local = mergeOptions<CalendarBaseProps>(defaults, props)
    const grid = local.type === "time" ? undefined : nested?.DatePicker
    const o = mergeOptions<CalendarBaseProps>(grid, local)
    const time = o.type === "time" || o.type === "datetime" ? nested?.TimePicker : undefined
    const multiple = o.selection === "multiple"
    if (multiple && o.type && o.type !== "date") console.warn("FishtVue Calendar: multiple поддерживает только date")
    return {
      ...o,
      class: local.class,
      classes: local.classes,
      type: multiple ? ("date" as const) : (o.type ?? ("date" as const)),
      disabled: o.disabled ?? time?.disabled,
      required: o.required ?? time?.required,
      timeHeader: o.timeHeader ?? time?.timeHeader,
      hourCycle: o.hourCycle ?? time?.hourCycle,
      precision: o.precision ?? time?.precision,
      timeRules: o.timeRules ?? time?.timeRules,
      locale: getLocaleMetadata(o.locale ?? time?.locale ?? config?.getActiveLocale() ?? "en").dateLocale,
      timezone: validZone(o.timezone ?? time?.timezone)
    }
  })
  const closeOnSelect = computed(
    () => options.value.closeOnSelect ?? (options.value.type === "date" && options.value.selection !== "multiple")
  )
  const {
    value,
    dates,
    invalid: timeInvalid,
    referenceDate,
    selection,
    select,
    clear
  } = useDateSelection(options, commit)
  const t = useCalendarText(() => options.value.locale)
  const preview = ref<CalendarRange | null>(null)
  function showPreview(range: CalendarRange | null) {
    preview.value = range
    emit("range-preview", range)
  }
  const lastPage = ref<Date>()
  watch([value, () => options.value.view, () => options.value.page, () => options.value.timezone], () => {
    lastPage.value = undefined
  })
  function rememberPage(page: Date) {
    lastPage.value = page
    emit("update:page", page)
  }
  const mode = computed(() => options.value.mode ?? calendar.componentsStyle() ?? "outlined")
  const format = computed(() => {
    const o = options.value
    const clock = hour12(o)
    const precision = o.precision ?? "minute"
    const minutes = precision === "hour" ? "" : ":mm"
    const seconds = precision === "second" ? ":ss" : precision === "millisecond" ? ":ss.SSS" : ""
    const time = (clock ? "hh" : "HH") + minutes + seconds + (clock ? " A" : "")
    return (
      o.format ??
      o.formats?.[o.type] ??
      (o.type === "date" ? "DD MMMM YYYY" : o.type === "time" ? time : "DD MMMM YYYY " + time)
    )
  })
  const labels = computed(() =>
    (preview.value ? [preview.value.start, preview.value.end] : dates.value).map((date) =>
      formatCalendarDate(date, format.value, options.value.locale, options.value.timezone)
    )
  )
  const text = computed(() => labels.value.join(selection.value === "multiple" ? ", " : " – "))
  const visibleCount = ref(1)
  const visibleLabels = computed(() => labels.value.slice(0, visibleCount.value).join(", "))
  const hiddenCount = computed(() => Math.max(0, labels.value.length - visibleCount.value))
  let resize: ResizeObserver | undefined
  function measureLabels() {
    const el = control.value
    if (!el || selection.value !== "multiple" || labels.value.length < 2) return
    const width = el.clientWidth
    if (!width) return
    // Измеряем в шрифте поля. Для длинного списка достаточно первого переполнения.
    const sample = document.createElement("span")
    sample.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none"
    el.appendChild(sample)
    let count = 0
    for (const label of labels.value) {
      sample.textContent = (sample.textContent ? sample.textContent + ", " : "") + label
      const remaining = labels.value.length - count - 1
      const reserved = remaining ? 22 + String(remaining).length * 8 : 0
      if (sample.offsetWidth + reserved > width - 8) break
      count++
    }
    sample.remove()
    visibleCount.value = Math.max(1, count)
  }
  watch(labels, measureLabels, { flush: "post" })
  onBeforeUnmount(() => resize?.disconnect())
  const timeValue = computed(() => (Array.isArray(value.value) ? null : value.value))
  const timeProps = computed<CalendarTimeOptions>(() => {
    const { locale, timezone, hourCycle, precision, timeHeader, timeRules, disabled, required } = options.value
    return { locale, timezone, hourCycle, precision, timeHeader, timeRules, disabled, required }
  })
  const gridProps = computed<DatePickerBaseProps>(() => {
    const {
      selection,
      view,
      maxSelected,
      rows,
      columns,
      step,
      expanded,
      trimWeeks,
      titlePosition,
      titleFormat,
      weekdayFormat,
      page,
      initialPagePosition,
      dayContext,
      navVisibility,
      minPage,
      maxPage,
      navigation,
      swipe,
      pageTransition,
      firstDayOfWeek,
      weekNumbers,
      weekNumberPosition,
      isoWeekNumbers,
      minDate,
      maxDate,
      disabledDates,
      attributes,
      selectionAttribute,
      previewAttribute,
      formats,
      color,
      bordered,
      transparent
    } = options.value
    return {
      ...timeProps.value,
      selection,
      view,
      maxSelected,
      rows,
      columns,
      step,
      expanded,
      trimWeeks,
      titlePosition,
      titleFormat,
      weekdayFormat,
      page: page ?? lastPage.value,
      initialPagePosition: page == null && lastPage.value ? 1 : initialPagePosition,
      dayContext,
      navVisibility,
      minPage,
      maxPage,
      navigation,
      swipe,
      pageTransition,
      firstDayOfWeek,
      weekNumbers,
      weekNumberPosition,
      isoWeekNumbers,
      minDate,
      maxDate,
      disabledDates,
      attributes,
      selectionAttribute,
      previewAttribute,
      formats,
      color,
      bordered: bordered ?? false,
      transparent: transparent ?? true
    }
  })
  const slotNames = [
    "header",
    "title",
    "prevButton",
    "nextButton",
    "weekday",
    "weekNumber",
    "day",
    "dayPopover",
    "timeHeader"
  ] as const
  const windowProps = computed(() => ({
    position: "bottom-left" as const,
    eventClose: "click" as const,
    marginPx: 5,
    ariaLabel: options.value.label ?? t("choose"),
    ...defaults?.fixWindowProps,
    ...props.fixWindowProps
  }))
  const manualClick = computed(() => !windowProps.value.eventOpen || windowProps.value.eventOpen === "click")
  const availableHeight = ref<number>()
  function fit() {
    const el = control.value
    if (!el) return
    const box = el.getBoundingClientRect()
    const margin = (windowProps.value.marginPx ?? 5) * 2 + Math.abs(windowProps.value.translatePx ?? 0) + 8
    availableHeight.value = Math.max(0, Math.floor(Math.max(box.top, window.innerHeight - box.bottom) - margin))
  }
  watch(opened, (active, _, cleanup) => {
    if (!active) return
    window.addEventListener("resize", fit)
    window.addEventListener("scroll", fit, true)
    cleanup(() => {
      window.removeEventListener("resize", fit)
      window.removeEventListener("scroll", fit, true)
    })
  })
  watch(
    [labels, opened],
    () => {
      if (opened.value) fit()
    },
    { flush: "post" }
  )
  const layoutClasses = computed(() =>
    mergeClasses(defaults?.classes ?? {}, props.classes ?? {}, {
      base:
        (focused.value || opened.value) && !options.value.invalid && !timeInvalid.value
          ? "ring-2 ring-inset ring-theme-600 dark:ring-theme-500"
          : undefined
    })
  )
  const layoutProps = computed(() => {
    const {
      label,
      labelMode,
      required,
      disabled,
      loading,
      invalid,
      messageInvalid,
      help,
      clearable,
      width,
      height,
      offsetTop
    } = options.value
    return {
      label,
      labelMode,
      required,
      disabled,
      loading,
      invalid: !disabled && (invalid || timeInvalid.value),
      messageInvalid,
      help,
      clearable: clearable && !required,
      width,
      height,
      offsetTop
    }
  })
  function focus() {
    control.value?.focus({ preventScroll: true })
  }
  function blur() {
    control.value?.blur()
  }
  function open() {
    if (options.value.disabled || opened.value) return
    opened.value = true
    emit("active", true)
    void nextTick(() => {
      if (!opened.value) return
      datePicker.value?.focusDate()
      timePicker.value?.focus()
    })
  }
  function close(restore = true) {
    if (!opened.value) return
    datePicker.value?.cancelPreview()
    opened.value = false
    emit("active", false)
    if (restore) void nextTick(focus)
  }
  function escape() {
    if (!datePicker.value?.cancelPreview()) close()
  }
  function toggle() {
    if (opened.value) close()
    else open()
  }
  function commit(next: CalendarValue) {
    emit("update:invalid", false)
    emit("update:modelValue", next)
    emit("change:modelValue", next)
    if (closeOnSelect.value) close()
  }
  function run(action: (picker: DatePickerExpose) => void) {
    if (options.value.type === "time" || options.value.disabled) return
    if (datePicker.value) action(datePicker.value)
    else {
      open()
      void nextTick(() => {
        if (datePicker.value) action(datePicker.value)
      })
    }
  }
  const moveTo = (date: Date) => run((p) => p.moveTo(date))
  const moveToSelection = (edge?: "start" | "end") => run((p) => p.moveToSelection(edge))
  const moveBy = (pages: number) => run((p) => p.moveBy(pages))
  const moveToToday = () => run((p) => p.moveToToday())
  const setView = (view: CalendarView) => run((p) => p.setView(view))
  watch(
    () => options.value.disabled,
    (v) => {
      if (v) close(false)
    }
  )
  onMounted(() => {
    measureLabels()
    if (typeof ResizeObserver !== "undefined" && control.value) {
      resize = new ResizeObserver(measureLabels)
      resize.observe(control.value)
    }
    if (options.value.autoFocus) open()
  })
  defineExpose({
    componentCalendar,
    open,
    close,
    toggle,
    focus,
    blur,
    clear,
    select,
    moveTo,
    moveBy,
    moveToToday,
    moveToSelection,
    setView
  })
</script>
<template>
  <InputLayout
    ref="layout"
    data-calendar
    :id="props.id"
    :class="raw('root')"
    :classes="layoutClasses"
    :mode="mode"
    :value="text"
    :has-value="!!text || opened"
    v-bind="layoutProps"
    @clear="clear">
    <template #default="{ id: fieldId, labelledby }">
      <button
        type="button"
        ref="control"
        :id="fieldId"
        data-calendar-control
        :aria-labelledby="labelledby"
        :aria-label="labelledby ? undefined : options.placeholder || t('choose')"
        aria-haspopup="dialog"
        :aria-expanded="opened"
        :aria-controls="opened ? id : undefined"
        :aria-invalid="!!options.invalid || timeInvalid"
        :disabled="options.disabled"
        :class="
          cls(
            'control',
            'flex items-center min-h-[36px] w-full min-w-0 text-start px-1 py-2 text-sm focus:outline-none'
          )
        "
        @focus="focused = true"
        @blur="focused = false"
        @click="manualClick && toggle()"
        @keydown.enter.prevent="toggle"
        @keydown.space.prevent="toggle"
        @keydown.down.prevent="open">
        <span
          data-calendar-text
          :title="hiddenCount && selection === 'multiple' ? text : undefined"
          :class="
            cls(
              'text',
              'flex items-center gap-x-1 min-w-0 text-surface-900 dark:text-surface-100',
              selection !== 'multiple' && 'flex-wrap',
              selection === 'range' && options.precision === 'millisecond' && 'text-xs',
              options.disabled && 'opacity-50'
            )
          ">
          <slot name="value" :value="value" :text="text">
            <span v-if="!text && (opened || !options.label)" :class="calendar.setStyle('text-surface-400')">{{
              options.placeholder
            }}</span>
            <template v-else-if="selection === 'range' && labels.length">
              <span>{{ labels[0] }}</span>
              <span :class="calendar.setStyle('inline-flex items-center min-w-0')">
                <span
                  data-calendar-separator
                  :class="
                    cls(
                      'separator',
                      'text-surface-400 mx-1',
                      getLocaleMetadata(options.locale).direction === 'rtl' && 'rotate-180'
                    )
                  ">
                  <Icons
                    v-if="options.separator !== 'none'"
                    :type="options.separator === 'points' ? 'EllipsisVertical' : 'ArrowLongRight'"
                    class="size-4" />
                </span>
                <span>{{ labels[1] }}</span></span
              >
            </template>
            <template v-else-if="selection === 'multiple' && labels.length">
              <span :class="calendar.setStyle('truncate max-w-full')">{{ visibleLabels }}</span>
              <span
                v-if="hiddenCount"
                data-calendar-counter
                :title="text"
                :class="
                  cls(
                    'counter',
                    'rounded-md bg-theme-100 dark:bg-theme-900 text-theme-700 dark:text-theme-100 text-xs font-medium px-1.5 py-0.5'
                  )
                "
                >+{{ hiddenCount }}</span
              >
            </template>
            <template v-else>{{ text }}</template>
          </slot>
        </span>
      </button>
    </template>
    <template #body>
      <FixWindow
        v-bind="windowProps"
        :event-open="manualClick || options.disabled ? 'none' : windowProps.eventOpen"
        :role="windowProps.role ?? 'dialog'"
        @open="open"
        :model-value="opened"
        class="z-30"
        :classes="{ content: 'p-0', ...windowProps.classes }"
        @close="(event) => close(!event || event.type === 'keydown')">
        <div
          v-if="opened"
          :id="id"
          data-calendar-picker
          :style="
            !config?.config.unstyled && availableHeight
              ? { maxHeight: availableHeight + 'px', maxWidth: 'calc(100vw - 1rem)', scrollPaddingBottom: '3rem' }
              : undefined
          "
          :class="
            cls(
              'picker',
              'print:hidden rounded-xl border shadow-xl max-h-[85vh] overflow-auto border-surface-200 dark:border-surface-700',
              mode === 'filled' ? 'bg-surface-100 dark:bg-surface-900' : 'bg-white dark:bg-surface-950',
              mode === 'underlined' && 'rounded-none'
            )
          "
          @keydown.esc.stop.prevent="escape">
          <TimePicker
            v-if="options.type === 'time'"
            ref="timePicker"
            v-bind="timeProps"
            :selection="selection === 'range' ? 'range' : 'single'"
            :model-value="timeValue"
            :reference-date="referenceDate"
            @update:model-value="select">
            <template v-if="$slots.timeHeader" #timeHeader="ctx"><slot name="timeHeader" v-bind="ctx" /></template>
          </TimePicker>
          <DatePicker
            v-else
            ref="datePicker"
            v-bind="gridProps"
            :model-value="value"
            :type="options.type"
            @update:model-value="select"
            @update:page="rememberPage"
            @update:view="emit('update:view', $event)"
            @day-click="emit('day-click', $event)"
            @day-focus="emit('day-focus', $event)"
            @range-preview="showPreview"
            @week-click="emit('week-click', $event)">
            <template v-for="name in slotNames.filter((key) => $slots[key])" #[name]="ctx"
              ><slot :name="name" v-bind="ctx"
            /></template>
          </DatePicker>
          <div
            v-if="$slots.footer || !closeOnSelect"
            :class="
              calendar.setStyle(
                'sticky bottom-0 z-10 bg-inherit flex items-center justify-between gap-3 px-3 py-2 border-t border-surface-200 dark:border-surface-800'
              )
            ">
            <slot name="footer" :value="value" :clear="clear" :today="moveToToday">
              <span :class="calendar.setStyle('text-xs text-surface-500')">{{
                selection === "multiple" ? t("selected") + " " + labels.length : ""
              }}</span>
              <button
                type="button"
                data-calendar-done
                :class="calendar.setStyle('px-3 py-1 text-sm rounded-md bg-theme-600 hover:bg-theme-700 text-white')"
                @click="close()">
                {{ t("done") }}
              </button>
            </slot>
          </div>
        </div>
      </FixWindow>
      <slot />
    </template>
    <template v-if="$slots.before" #before><slot name="before" /></template>
    <template v-if="$slots.after" #after><slot name="after" /></template>
  </InputLayout>
</template>
