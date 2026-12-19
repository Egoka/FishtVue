<script setup lang="ts">
  import { computed, inject, useId, ref, shallowRef, nextTick, onBeforeUnmount, watch } from "vue"
  import Component from "fishtvue/component"
  import { FishtVueSymbol, getLocaleMetadata } from "fishtvue/config"
  import {
    mergeOptions,
    validZone,
    formatCalendarDate,
    instant,
    midnight,
    wallTime,
    dateKey
  } from "fishtvue/utils/calendarHandler"
  import TimePicker from "fishtvue/time-picker/TimePicker.vue"
  import FixWindow from "fishtvue/fixwindow/FixWindow.vue"
  import Icons from "fishtvue/icons/Icons.vue"
  import type {
    DatePickerBaseProps,
    DatePickerClassKey,
    DatePickerEmits,
    CalendarDay,
    CalendarView
  } from "./DatePicker"
  import { useCalendarText } from "./composables/useCalendarText"
  import { useDateSelection } from "./composables/useDateSelection"
  import { useCalendarPages } from "./composables/useCalendarPages"
  import { useDateAttributes } from "./composables/useDateAttributes"
  import DatePickerDay from "./components/DatePickerDay.vue"
  import DatePickerNavigation from "./components/DatePickerNavigation.vue"
  const props = withDefaults(defineProps<DatePickerBaseProps>(), {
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
    transparent: undefined
  })
  const emit = defineEmits<DatePickerEmits>()
  const picker = new Component<"DatePicker">()
  const config = inject(FishtVueSymbol, undefined)
  const defaults = picker.getOptions()
  const { cls, pick: aspect } = picker.resolveClasses<DatePickerClassKey>(props)
  const options = computed(() => {
    const o = mergeOptions<DatePickerBaseProps>(defaults, props)
    const time = o.type === "datetime" ? config?.config.componentsOptions?.TimePicker : undefined
    const locale = getLocaleMetadata(o.locale ?? time?.locale ?? config?.getActiveLocale() ?? "en")
    if (o.selection === "multiple" && o.type === "datetime")
      console.warn("FishtVue DatePicker: multiple поддерживает только date")
    return {
      ...o,
      locale: locale.dateLocale,
      rtl: locale.direction === "rtl",
      timezone: validZone(o.timezone ?? time?.timezone),
      timeRules: o.timeRules ?? time?.timeRules,
      precision: o.precision ?? time?.precision,
      timeHeader: o.timeHeader ?? time?.timeHeader,
      hourCycle: o.hourCycle ?? time?.hourCycle,
      type: o.selection === "multiple" ? ("date" as const) : o.type
    }
  })
  const t = useCalendarText(() => options.value.locale)
  const componentDatePicker = ref<HTMLElement>()
  const {
    value,
    referenceDate,
    rejected,
    selection,
    walls,
    blocked,
    anchor,
    preview,
    select,
    pick,
    cancel,
    clear,
    hover
  } = useDateSelection(
    options,
    (v) => emit("update:modelValue", v),
    (v) => emit("range-preview", v)
  )
  const {
    page,
    pages,
    cursor,
    columns,
    panelWidth,
    view,
    today,
    go,
    overlaps,
    moveBy,
    moveTo,
    moveToToday,
    moveToSelection,
    prev,
    next,
    canPrev,
    canNext,
    focusDate,
    keydown
  } = useCalendarPages(options, walls, componentDatePicker, (d) => emit("update:page", d), blocked)
  const decorate = useDateAttributes(options, walls, preview, blocked)
  const zone = computed(() => options.value.timezone)
  const format = (day: Date, mask: string) => formatCalendarDate(day, mask, options.value.locale, "UTC")
  const navigation = ref(false)
  const navigationPage = ref<Date>()
  const panel = ref<HTMLElement>()
  function toggle(target?: Date) {
    navigationPage.value = target ?? page.value
    navigation.value = !navigation.value
    if (navigation.value) void nextTick(() => panel.value?.querySelector("button")?.focus())
    else focusDate()
  }
  function revealNavigation(day: Date, mode: "hover" | "focus") {
    if (
      !navigation.value &&
      !options.value.disabled &&
      options.value.navigation !== false &&
      options.value.navVisibility?.includes(mode)
    )
      toggle(day)
  }
  function choosePage(day: Date) {
    go(day)
    toggle()
  }
  function setView(v: CalendarView) {
    if (view.value === v) return
    const active = cursor.value
    view.value = v
    emit("update:view", v)
    if (active) void nextTick(() => go(active))
  }
  const panels = computed(() =>
    pages.value.map(({ start, rows }) => {
      const title = format(
        start,
        options.value.titleFormat ??
          options.value.formats?.title ??
          (view.value === "month" ? "MMMM YYYY" : "DD MMMM YYYY")
      )
      const header = { title, page: instant(start, zone.value) ?? start, prev, next, toggle: () => toggle(start) }
      const weekdays = (rows[0] ?? []).map((cell) => ({
        date: cell.date,
        label: format(cell.wall, options.value.weekdayFormat ?? options.value.formats?.weekdays ?? "WW")
      }))
      const weeks = rows
        .map((row) => row.map((cell) => decorate(cell, today.value)))
        .filter((week): week is [CalendarDay, ...CalendarDay[]] => week.length > 0)
      return { start, header, weekdays, weeks }
    })
  )
  const focusKey = computed(() => {
    const available = panels.value.flatMap((p) => p.weeks.flat()).filter((d) => !d.disabled && d.currentMonth)
    const key = cursor.value && dateKey(cursor.value)
    return (
      available.find((d) => d.id === key) ??
      available.find((d) => d.selected) ??
      available.find((d) => d.today) ??
      available[0]
    )?.id
  })
  const tooltipId = useId()
  const popover = shallowRef<{ day: CalendarDay; el: HTMLElement }>()
  let timer: ReturnType<typeof setTimeout> | undefined
  function keepOpen() {
    if (popover.value?.day.attributes.some((a) => a.popover?.interactive)) clearTimeout(timer)
  }
  function hide() {
    clearTimeout(timer)
    popover.value = undefined
  }
  function leave() {
    clearTimeout(timer)
    timer = setTimeout(hide, 160)
  }
  function enter(day: CalendarDay, event: Event) {
    clearTimeout(timer)
    hover(day.date)
    if (day.attributes.some((a) => a.popover)) popover.value = { day, el: event.currentTarget as HTMLElement }
    else hide()
  }
  function focus(day: CalendarDay, event: FocusEvent) {
    cursor.value = midnight(wallTime(day.date, zone.value))
    emit("day-focus", day)
    enter(day, event)
  }
  function click(day: CalendarDay) {
    if (day.disabled) return
    hide()
    emit("day-click", day)
    pick(day.date)
  }
  function cancelPreview() {
    if (!anchor.value) return false
    cancel()
    hide()
    return true
  }
  function escape(e: KeyboardEvent) {
    if (navigation.value || popover.value || anchor.value) {
      e.stopPropagation()
      if (navigation.value) toggle()
      else if (!cancelPreview()) hide()
    }
  }
  watch(page, hide)
  onBeforeUnmount(hide)
  let swipeStart: { x: number; y: number } | undefined
  function touchStart(e: TouchEvent) {
    const touch = e.touches[0]
    if (touch) swipeStart = { x: touch.clientX, y: touch.clientY }
  }
  function touchEnd(e: TouchEvent) {
    if (!swipeStart || options.value.disabled || options.value.swipe === false || navigation.value) return
    const touch = e.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - swipeStart.x,
      dy = touch.clientY - swipeStart.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0 !== options.value.rtl) next()
      else prev()
    }
    swipeStart = undefined
  }
  const numbers = computed(() => options.value.weekNumbers || options.value.isoWeekNumbers)
  const right = computed(() => options.value.weekNumberPosition?.startsWith("right"))
  const outside = computed(() => numbers.value && options.value.weekNumberPosition?.endsWith("outside"))
  const daysPerRow = computed(() => panels.value[0]?.weekdays.length ?? 7)
  const gridColumns = computed(() =>
    numbers.value && !outside.value
      ? right.value
        ? "1fr ".repeat(daysPerRow.value) + "2rem"
        : "2rem " + "1fr ".repeat(daysPerRow.value)
      : "repeat(" + daysPerRow.value + ",minmax(0,1fr))"
  )
  const navButton =
    "size-8 flex items-center justify-center rounded-md text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-theme-500"
  const styled = computed(() => !config?.config.unstyled)
  const timeValue = computed(() => (Array.isArray(value.value) ? null : value.value))
  const animation = computed(() => options.value.pageTransition ?? "slide-h")
  const motion = computed(() => aspect("animation", "motion-safe:transition-all motion-safe:duration-200"))
  const initial = computed(() =>
    animation.value === "none"
      ? ""
      : picker.setStyle([
          "motion-safe:opacity-0",
          animation.value === "slide-h" && "motion-safe:translate-x-2",
          animation.value === "slide-v" && "motion-safe:translate-y-2"
        ])
  )
  defineExpose({
    componentDatePicker,
    cancelPreview,
    next,
    prev,
    moveTo,
    moveBy,
    moveToToday,
    moveToSelection,
    focusDate,
    select,
    clear,
    setView
  })
</script>
<template>
  <div
    ref="componentDatePicker"
    data-date-picker
    :dir="options.rtl ? 'rtl' : 'ltr'"
    :class="
      cls(
        'root',
        'relative rounded-xl max-w-full text-sm text-surface-900 dark:text-surface-100',
        options.expanded ? 'w-full' : 'w-fit',
        options.bordered !== false && 'border border-surface-200 dark:border-surface-700',
        !options.transparent && 'bg-white dark:bg-surface-950'
      )
    "
    @keydown.esc="escape"
    @touchstart.passive="touchStart"
    @touchend.passive="touchEnd">
    <div
      v-if="navigation && page"
      ref="panel"
      data-date-picker-navigation
      :class="cls('navigation', 'p-3 w-72 max-w-full')">
      <DatePickerNavigation
        :picker="picker"
        :page="navigationPage ?? page"
        :locale="options.locale"
        :format="options.formats?.navMonths ?? 'MMM'"
        :overlaps="overlaps"
        @pick="choosePage"
        @close="toggle" />
    </div>
    <div
      v-else
      :class="picker.setStyle('grid')"
      :style="styled ? { gridTemplateColumns: 'repeat(' + columns + ',minmax(0,1fr))' } : undefined">
      <section
        v-for="(pane, i) in panels"
        :key="i"
        :class="picker.setStyle(['p-3 max-w-full min-w-0', outside && (right ? 'pe-11' : 'ps-11')])"
        :style="styled ? { width: options.expanded ? '100%' : panelWidth + 'rem', maxWidth: '100%' } : undefined">
        <div data-date-picker-header :class="cls('header', 'flex items-center justify-between mb-1 gap-1')">
          <slot name="header" v-bind="pane.header">
            <button
              v-if="i === 0"
              type="button"
              data-date-picker-prev-button
              :disabled="!canPrev || options.disabled"
              :aria-label="t('previous')"
              :class="cls('prevButton', navButton)"
              @click="prev">
              <slot name="prevButton" v-bind="pane.header"
                ><Icons :type="options.rtl ? 'ChevronRight' : 'ChevronLeft'" class="size-4"
              /></slot>
            </button>
            <button
              type="button"
              data-date-picker-title
              :disabled="options.disabled || options.navigation === false"
              :class="
                cls(
                  'title',
                  'flex-1 rounded-md py-1 px-2 font-semibold text-sm hover:bg-surface-100 dark:hover:bg-surface-800',
                  options.titlePosition === 'left'
                    ? 'text-left'
                    : options.titlePosition === 'right'
                      ? 'text-right'
                      : 'text-center'
                )
              "
              @mouseenter="revealNavigation(pane.start, 'hover')"
              @focus="revealNavigation(pane.start, 'focus')"
              @click="pane.header.toggle">
              <slot name="title" v-bind="pane.header">{{ pane.header.title }}</slot>
            </button>
            <button
              v-if="i === panels.length - 1"
              type="button"
              data-date-picker-next-button
              :disabled="!canNext || options.disabled"
              :aria-label="t('next')"
              :class="cls('nextButton', navButton)"
              @click="next">
              <slot name="nextButton" v-bind="pane.header"
                ><Icons :type="options.rtl ? 'ChevronLeft' : 'ChevronRight'" class="size-4"
              /></slot>
            </button>
          </slot>
        </div>
        <Transition
          :css="animation !== 'none'"
          @leave="(_el, done) => done()"
          :enter-active-class="animation !== 'none' ? picker.setStyle(motion) : ''"
          :enter-from-class="initial">
          <div
            :key="pane.start.getTime()"
            role="grid"
            :aria-label="pane.header.title"
            :aria-multiselectable="selection !== 'single'"
            data-date-picker-grid
            :class="cls('grid', 'w-full')">
            <div
              role="row"
              :class="picker.setStyle('grid items-center text-center h-7')"
              :style="{ gridTemplateColumns: gridColumns }">
              <span
                v-if="numbers && !outside"
                role="columnheader"
                :class="picker.setStyle(right ? 'order-last' : 'order-first')"
                >#</span
              >
              <span
                v-for="weekday in pane.weekdays"
                :key="+weekday.date"
                role="columnheader"
                data-date-picker-weekday
                :class="cls('weekday', 'text-xs font-medium text-surface-500 dark:text-surface-400')"
                ><slot name="weekday" v-bind="weekday">{{ weekday.label }}</slot></span
              >
            </div>
            <div
              v-for="week in pane.weeks"
              :key="week[0].id"
              role="row"
              :class="picker.setStyle('relative grid items-center')"
              :style="{ gridTemplateColumns: gridColumns }">
              <button
                v-if="numbers"
                type="button"
                role="rowheader"
                data-date-picker-week-number
                :style="
                  styled && outside ? (right ? { insetInlineEnd: '-2rem' } : { insetInlineStart: '-2rem' }) : undefined
                "
                :aria-label="t('week') + ' ' + week[0].weekNumber"
                :disabled="options.disabled"
                :class="
                  cls(
                    'weekNumber',
                    'text-xs text-surface-500',
                    right ? 'order-last' : 'order-first',
                    outside && 'absolute w-7 rounded-md bg-surface-100 dark:bg-surface-800'
                  )
                "
                @click="emit('week-click', week)">
                <slot name="weekNumber" :week="week" :number="week[0].weekNumber">{{ week[0].weekNumber }}</slot>
              </button>
              <div
                v-for="day in week"
                :key="day.id"
                role="gridcell"
                :aria-selected="day.committed"
                :aria-disabled="day.disabled">
                <DatePickerDay
                  :day="day"
                  :tooltip="popover?.day.id === day.id ? tooltipId : undefined"
                  :label="formatCalendarDate(day.date, 'WWWW, DD MMMM YYYY', options.locale, zone)"
                  :tab="day.id === focusKey && day.currentMonth ? 0 : -1"
                  :picker="picker"
                  :cls="cls"
                  :rtl="options.rtl"
                  :color="options.color ?? 'theme'"
                  @keydown="keydown($event, midnight(wallTime(day.date, zone)), options.rtl)"
                  @focus="focus(day, $event)"
                  @blur="leave"
                  @mouseenter="enter(day, $event)"
                  @mouseleave="leave"
                  @click="click(day)">
                  <slot name="day" :day="day" :attributes="day.attributes">{{ day.day }}</slot>
                </DatePickerDay>
              </div>
            </div>
          </div>
        </Transition>
      </section>
    </div>
    <span aria-live="polite" :class="picker.setStyle('sr-only')"
      >{{ panels.map((p) => p.header.title).join(", ") }}
      {{
        preview
          ? formatCalendarDate(preview.start, "L", options.locale, zone) +
            " – " +
            formatCalendarDate(preview.end, "L", options.locale, zone)
          : ""
      }}</span
    >
    <div v-if="rejected" role="alert" :class="picker.setStyle('text-xs text-red-600 dark:text-red-400 text-center')">
      {{ t("invalidTime") }}
    </div>
    <TimePicker
      v-if="options.type === 'datetime'"
      :model-value="timeValue"
      :reference-date="referenceDate"
      :selection="selection === 'range' ? 'range' : 'single'"
      :locale="options.locale"
      :timezone="zone"
      :hour-cycle="options.hourCycle"
      :precision="options.precision"
      :time-rules="options.timeRules"
      :time-header="options.timeHeader"
      :disabled="options.disabled || !!anchor"
      :required="options.required"
      :class="picker.setStyle('border-t border-surface-200 dark:border-surface-800')"
      @update:model-value="select">
      <template v-if="$slots.timeHeader" #timeHeader="ctx"><slot name="timeHeader" v-bind="ctx" /></template>
    </TimePicker>
    <div v-if="$slots.footer" data-date-picker-footer :class="cls('footer', 'px-3 pb-2')">
      <slot name="footer" :value="value" :clear="clear" :today="moveToToday" />
    </div>
    <FixWindow
      :model-value="!!popover"
      :el="popover?.el"
      event-open="none"
      event-close="none"
      :position="popover?.day.attributes.find((a) => a.popover)?.popover?.position ?? 'top'"
      role="tooltip"
      @close="hide">
      <div
        v-if="popover"
        :id="tooltipId"
        @focusin="keepOpen"
        @focusout="leave"
        :class="
          picker.setStyle('rounded-md bg-surface-900 dark:bg-surface-100 text-white dark:text-surface-900 text-xs p-2')
        "
        @mouseenter="keepOpen"
        @mouseleave="leave">
        <slot name="dayPopover" :day="popover.day" :attributes="popover.day.attributes">
          <div v-if="options.formats?.dayPopover !== ''">
            {{
              formatCalendarDate(popover.day.date, options.formats?.dayPopover ?? "DD MMMM YYYY", options.locale, zone)
            }}
          </div>
          <div v-for="(a, i) in popover.day.attributes.filter((a) => a.popover)" :key="a.key ?? i">
            {{ a.popover?.label }}
          </div>
        </slot>
      </div>
    </FixWindow>
  </div>
</template>
