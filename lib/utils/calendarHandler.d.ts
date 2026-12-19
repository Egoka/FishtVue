import type {
  CalendarDate,
  CalendarValue,
  CalendarInputValue,
  CalendarSelection,
  CalendarTimeOptions,
  TimeUnit,
  TimeRule,
  CalendarType,
  CalendarRange
} from "../date-picker/CalendarTypes"
export declare function formatter(
  locale: string,
  timezone: string | undefined,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat
export declare function validZone(zone?: string): string | undefined
export declare function wallTime(date: Date, zone?: string): Date
export declare const DAY = 86400000
export declare function instant(wall: Date, zone?: string, previous?: Date): Date | null
export declare function midnight(wall: Date): Date
export declare function dateKey(wall: Date): string
export declare function readDate(
  value: CalendarDate | undefined | null,
  zone?: string,
  formats?: string[],
  locale?: string
): Date | null
export declare function normalizeSelection(
  input: CalendarInputValue | undefined,
  selection: CalendarSelection,
  zone?: string,
  formats?: string[],
  locale?: string
): CalendarValue
export declare function ordered(a: Date, b: Date): CalendarRange
export declare function dateList(value: CalendarValue): Date[]
export declare function hour12(options: CalendarTimeOptions): boolean
export declare function formatCalendarDate(date: Date, mask: string, locale?: string, zone?: string): string
export declare const timeUnits: TimeUnit[]
export declare function timeParts(wall: Date): {
  hours: number
  minutes: number
  seconds: number
  milliseconds: number
}
export declare function unitValues(unit: TimeUnit, rule: TimeRule | undefined, date: Date): number[]
export declare function timeRule(
  options: CalendarTimeOptions,
  index: number,
  unit: TimeUnit,
  type: CalendarType
): TimeRule | undefined
export declare function applyTime(
  date: Date,
  options: CalendarTimeOptions,
  index?: number,
  type?: CalendarType
): Date | null
export declare function mergeOptions<T extends object>(defaults: Partial<T> | undefined, props: T): T
