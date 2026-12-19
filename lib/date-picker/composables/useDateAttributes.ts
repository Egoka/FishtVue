import { computed, type ComputedRef } from "vue"
import type { CalendarAttribute, CalendarDay, CalendarRange, CalendarGridOptions } from "../CalendarTypes"
import { decorate } from "../utils/datePattern"
import { midnight, wallTime } from "fishtvue/utils/calendarHandler"
import type { buildGrid } from "../utils/calendarGrid"

type Cell = ReturnType<typeof buildGrid>[number][number]
export function useDateAttributes(
  options: ComputedRef<CalendarGridOptions>,
  walls: ComputedRef<Date[]>,
  preview: Readonly<{ value: CalendarRange | null }>,
  blocked: ComputedRef<(day: Date) => boolean>
) {
  const attributes = computed(() => decorate(options.value.attributes, options.value.timezone))
  const selected = computed(() => new Set(walls.value.map(Number)))
  const previewBounds = computed(() =>
    preview.value
      ? [preview.value.start, preview.value.end].map((d) => +midnight(wallTime(d, options.value.timezone)))
      : []
  )
  return (cell: Cell, today?: Date): CalendarDay => {
    const o = options.value
    const day = +cell.wall
    const multiple = o.selection === "multiple"
    const marked = selected.value.has(day)
    const [start, end] = previewBounds.value.length
      ? previewBounds.value
      : o.selection === "range"
        ? walls.value.map(Number)
        : []
    const inside = start !== undefined && end !== undefined && start <= day && day <= end
    const [rangeStart, rangeEnd] = walls.value
    const temporary = !!preview.value && inside
    const endpoint = day === start || day === end
    const active = preview.value ? endpoint : marked
    const extra = preview.value
      ? temporary
        ? o.previewAttribute
        : undefined
      : marked || inside
        ? o.selectionAttribute
        : undefined
    const list: CalendarAttribute[] = attributes.value(cell.wall)
    if (extra) {
      const part = day === start ? "start" : day === end ? "end" : "middle"
      const highlight =
        typeof extra.highlight === "object" ? { ...extra.highlight, ...extra.highlight[part] } : extra.highlight
      list.push({
        ...extra,
        highlight,
        segment: inside && start !== end && highlight ? part : undefined,
        dates: cell.date
      })
    }
    return {
      ...cell,
      today: day === Number(today),
      committed:
        marked || (o.selection === "range" && !!rangeStart && !!rangeEnd && +rangeStart <= day && day <= +rangeEnd),
      selected: active,
      preview: temporary,
      rangeStart: day === start,
      rangeEnd: day === end,
      inRange: inside,
      disabled: blocked.value(cell.wall) || (multiple && !marked && selected.value.size >= (o.maxSelected ?? Infinity)),
      attributes: list
    }
  }
}
