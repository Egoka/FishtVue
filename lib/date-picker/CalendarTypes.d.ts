import type { ColorName } from "fishtvue/theme"
export type CalendarSelection = "single" | "range" | "multiple"
export type CalendarType = "date" | "datetime" | "time"
export type CalendarView = "month" | "week" | "day"
export interface CalendarRange {
  start: Date
  end: Date
}
export type CalendarValue = Date | CalendarRange | Date[] | null
export interface CalendarParts {
  year: number
  month: number
  day: number
  hours?: number
  minutes?: number
  seconds?: number
  milliseconds?: number
}
export type CalendarDate = Date | string | number | CalendarParts
export type CalendarInputValue = CalendarDate | CalendarDate[] | { start: CalendarDate; end: CalendarDate } | null
export interface CalendarRepeatRule {
  every?: "day" | "week" | "month" | "year"
  interval?: number
  weekdays?: number[]
  days?: number[]
  weeks?: number[]
  months?: number[]
  years?: number[]
  ordinalWeekdays?: [number, number][]
  from?: CalendarDate
  until?: CalendarDate
  on?: (CalendarRepeatRule | ((date: Date) => boolean))[]
}
export interface CalendarDatePattern {
  start?: CalendarDate
  end?: CalendarDate
  repeat?: CalendarRepeatRule
}
export type CalendarDateRule = CalendarDate | CalendarDatePattern | ((date: Date) => boolean)
export type CalendarDateSource = CalendarDateRule | CalendarDateRule[]
export interface CalendarMarker {
  color?: ColorName
  class?: string
}
export interface CalendarHighlight extends CalendarMarker {
  fill?: "solid" | "light" | "outline"
  start?: CalendarHighlight
  end?: CalendarHighlight
  middle?: CalendarHighlight
}
export interface CalendarPopover {
  label: string
  interactive?: boolean
  position?: "top" | "bottom" | "left" | "right"
}
export interface CalendarAttribute<T = unknown> {
  key?: string | number
  dates: CalendarDateSource
  highlight?: boolean | CalendarHighlight
  segment?: "start" | "middle" | "end"
  dot?: boolean | CalendarMarker
  bar?: boolean | CalendarMarker
  content?: CalendarMarker
  popover?: CalendarPopover
  order?: number
  data?: T
}
export interface CalendarDay {
  id: string
  date: Date
  day: number
  month: number
  year: number
  weekday: number
  weekNumber: number
  today: boolean
  currentMonth: boolean
  disabled: boolean
  committed: boolean
  selected: boolean
  rangeStart: boolean
  rangeEnd: boolean
  inRange: boolean
  preview: boolean
  attributes: CalendarAttribute[]
}
export type TimeUnit = "hours" | "minutes" | "seconds" | "milliseconds"
export type TimeRule =
  | number
  | number[]
  | { min?: number; max?: number; interval?: number }
  | ((value: number, date: Date) => boolean)
export type TimeRules = Partial<Record<TimeUnit, TimeRule>>
export interface CalendarTimeOptions {
  locale?: string
  timezone?: string
  hourCycle?: "12" | "24" | "locale"
  precision?: "hour" | "minute" | "second" | "millisecond"
  timeRules?: "auto" | TimeRules | [TimeRules, TimeRules]
  timeHeader?: boolean
  disabled?: boolean
  required?: boolean
}
export interface CalendarFormats {
  date?: string
  datetime?: string
  time?: string
  title?: string
  weekdays?: string
  navMonths?: string
  dayPopover?: string
  input?: string[]
}
export interface CalendarGridOptions extends CalendarTimeOptions {
  selection?: CalendarSelection
  view?: CalendarView
  maxSelected?: number
  rows?: number
  columns?: number
  step?: number
  expanded?: boolean
  trimWeeks?: boolean
  titlePosition?: "left" | "center" | "right"
  titleFormat?: string
  weekdayFormat?: string
  page?: CalendarDate
  initialPagePosition?: number
  dayContext?: "day" | "week"
  navVisibility?: "click" | "hover" | "focus" | "hover-focus"
  minPage?: CalendarDate
  maxPage?: CalendarDate
  navigation?: boolean
  swipe?: boolean
  pageTransition?: "none" | "fade" | "slide-h" | "slide-v"
  firstDayOfWeek?: number
  weekNumbers?: boolean
  weekNumberPosition?: "left" | "right" | "left-outside" | "right-outside"
  isoWeekNumbers?: boolean
  minDate?: CalendarDate
  maxDate?: CalendarDate
  disabledDates?: CalendarDateSource
  attributes?: CalendarAttribute[]
  selectionAttribute?: Omit<CalendarAttribute, "dates">
  previewAttribute?: Omit<CalendarAttribute, "dates">
  formats?: CalendarFormats
  color?: ColorName
  bordered?: boolean
  transparent?: boolean
}
export type CalendarMode =
  | { selection?: "single" | "range"; type?: CalendarType }
  | { selection: "multiple"; type?: "date" }
