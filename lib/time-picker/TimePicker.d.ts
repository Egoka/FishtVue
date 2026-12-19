import type { VNode } from "vue"
import type { ClassesMap, ClassComponent, GlobalComponentConstructor, StyleClass } from "../types"
import type { CalendarTimeOptions, CalendarRange, CalendarDate } from "../date-picker/CalendarTypes"
export type TimePickerClassKey =
  | "header"
  | "control"
  | "hours"
  | "minutes"
  | "seconds"
  | "milliseconds"
  | "period"
  | "separator"
  | "option"
  | "animation"
export interface TimePickerProps extends CalendarTimeOptions {
  referenceDate?: Date | null
  modelValue?: CalendarDate | { start: CalendarDate; end: CalendarDate } | null
  selection?: "single" | "range"
  class?: StyleClass
  classes?: ClassesMap<TimePickerClassKey>
}
export type TimePickerOption = Omit<TimePickerProps, "modelValue" | "referenceDate">
export type TimePickerEmits = {
  (event: "update:modelValue", value: Date | CalendarRange | null): void
}
export interface TimePickerSlots {
  timeHeader?(ctx: { date: Date; index: number }): VNode[]
  footer?(ctx: { value: Date | CalendarRange | null; clear: () => void; now: () => void }): VNode[]
}
export interface TimePickerExpose {
  componentTimePicker?: HTMLElement
  focus(): void
  clear(): void
  setTime(value: NonNullable<TimePickerProps["modelValue"]>): void
  setNow(): void
}
declare class TimePicker extends ClassComponent<TimePickerProps, TimePickerSlots, TimePickerEmits, TimePickerExpose> {}
declare module "vue" {
  export interface GlobalComponents {
    TimePicker: GlobalComponentConstructor<TimePicker>
  }
}
export default TimePicker
