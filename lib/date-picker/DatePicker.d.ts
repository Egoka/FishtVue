import type { VNode } from "vue"
import type { ClassesMap, ClassComponent, GlobalComponentConstructor, StyleClass } from "../types"
import type {
  CalendarDay,
  CalendarRange,
  CalendarView,
  CalendarValue,
  CalendarInputValue,
  CalendarGridOptions,
  CalendarMode
} from "./CalendarTypes"
export * from "./CalendarTypes"
export type DatePickerClassKey =
  | "header"
  | "title"
  | "navigation"
  | "prevButton"
  | "nextButton"
  | "grid"
  | "weekday"
  | "weekNumber"
  | "day"
  | "dayContent"
  | "highlight"
  | "dot"
  | "bar"
  | "footer"
  | "animation"
export interface DatePickerBaseProps extends CalendarGridOptions {
  modelValue?: CalendarInputValue
  type?: "date" | "datetime"
  class?: StyleClass
  classes?: ClassesMap<DatePickerClassKey>
}
export type DatePickerProps = DatePickerBaseProps & CalendarMode
export type DatePickerOption = Omit<DatePickerBaseProps, "modelValue" | "page">
export type DatePickerEmits = {
  (event: "update:modelValue", value: CalendarValue): void
  (event: "update:page", value: Date): void
  (event: "update:view", value: CalendarView): void
  (event: "day-click", value: CalendarDay): void
  (event: "day-focus", value: CalendarDay): void
  (event: "range-preview", value: CalendarRange | null): void
  (event: "week-click", value: CalendarDay[]): void
}
export interface DatePickerHeaderContext {
  page: Date
  title: string
  prev: () => void
  next: () => void
  toggle: () => void
}
export interface DatePickerDayContext {
  day: CalendarDay
  attributes: CalendarDay["attributes"]
}
export interface DatePickerSlots {
  header?(ctx: DatePickerHeaderContext): VNode[]
  title?(ctx: DatePickerHeaderContext): VNode[]
  prevButton?(ctx: DatePickerHeaderContext): VNode[]
  nextButton?(ctx: DatePickerHeaderContext): VNode[]
  weekday?(ctx: { date: Date; label: string }): VNode[]
  weekNumber?(ctx: { week: CalendarDay[]; number: number }): VNode[]
  day?(ctx: DatePickerDayContext): VNode[]
  dayPopover?(ctx: DatePickerDayContext): VNode[]
  timeHeader?(ctx: { date: Date; index: number }): VNode[]
  footer?(ctx: { value: CalendarValue; clear: () => void; today: () => void }): VNode[]
}
export interface DatePickerExpose {
  componentDatePicker?: HTMLElement
  setView(view: CalendarView): void
  next(): void
  prev(): void
  moveTo(date: Date): void
  moveBy(pages: number): void
  moveToToday(): void
  moveToSelection(edge?: "start" | "end"): void
  cancelPreview(): boolean
  focusDate(date?: Date): void
  select(value: CalendarInputValue): void
  clear(): void
}
declare class DatePicker extends ClassComponent<DatePickerProps, DatePickerSlots, DatePickerEmits, DatePickerExpose> {}
declare module "vue" {
  export interface GlobalComponents {
    DatePicker: GlobalComponentConstructor<DatePicker>
  }
}
export default DatePicker
