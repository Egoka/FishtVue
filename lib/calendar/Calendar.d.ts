import type { VNode } from "vue"
import type { ClassesMap, ClassComponent, GlobalComponentConstructor } from "../types"
import type { InputLayoutProps, InputLayoutClassKey } from "fishtvue/inputlayout"
import type { FixWindowProps } from "fishtvue/fixwindow"
import type {
  CalendarDay,
  CalendarRange,
  CalendarView,
  CalendarValue,
  CalendarInputValue,
  CalendarGridOptions,
  CalendarMode,
  CalendarType,
  DatePickerSlots
} from "fishtvue/date-picker"
export * from "../date-picker/CalendarTypes"
export type CalendarClassKey = InputLayoutClassKey | "control" | "text" | "picker" | "separator" | "counter"
export interface BaseCalendarProps extends CalendarGridOptions {
  type?: CalendarType
  format?: string
  separator?: "arrow" | "points" | "none"
  placeholder?: string
  autoFocus?: boolean
  closeOnSelect?: boolean
  fixWindowProps?: Partial<FixWindowProps>
}
export interface CalendarBaseProps
  extends Omit<InputLayoutProps, "value" | "hasValue" | "classes" | "disabled" | "required">, BaseCalendarProps {
  modelValue?: CalendarInputValue
  id?: string
  classes?: ClassesMap<CalendarClassKey>
}
export type CalendarProps = CalendarBaseProps & CalendarMode
export type CalendarOption = Omit<
  CalendarBaseProps,
  "modelValue" | "id" | "page" | "invalid" | "messageInvalid" | "loading"
>
export type CalendarEmits = {
  (event: "update:modelValue", value: CalendarValue): void
  (event: "change:modelValue", value: CalendarValue): void
  (event: "update:invalid", value: boolean): void
  (event: "active", value: boolean): void
  (event: "update:page", value: Date): void
  (event: "update:view", value: CalendarView): void
  (event: "day-click", value: CalendarDay): void
  (event: "day-focus", value: CalendarDay): void
  (event: "range-preview", value: CalendarRange | null): void
  (event: "week-click", value: CalendarDay[]): void
}
export interface CalendarSlots extends DatePickerSlots {
  before?(): VNode[]
  after?(): VNode[]
  default?(): VNode[]
  value?(ctx: { value: CalendarValue; text: string }): VNode[]
}
export interface CalendarExpose {
  componentCalendar?: HTMLElement
  setView(view: CalendarView): void
  open(): void
  close(): void
  toggle(): void
  focus(): void
  blur(): void
  clear(): void
  select(value: CalendarInputValue): void
  moveTo(date: Date): void
  moveBy(pages: number): void
  moveToSelection(edge?: "start" | "end"): void
  moveToToday(): void
}
declare class Calendar extends ClassComponent<CalendarProps, CalendarSlots, CalendarEmits, CalendarExpose> {}
declare module "vue" {
  export interface GlobalComponents {
    Calendar: GlobalComponentConstructor<Calendar>
  }
}
export default Calendar
