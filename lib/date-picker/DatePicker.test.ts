import { mount } from "@vue/test-utils"
import { onTestFinished, afterEach, it, expect } from "vitest"
import DatePicker from "./DatePicker.vue"
afterEach(() => {
  Reflect.deleteProperty(window, "FishtVue")
})
const date = (day: number) => new Date(2024, 1, day)
const day = (n: number) => '[data-date="2024-02-' + n + '"]'
it("передаёт резолвер классов дня как функцию без предупреждений Vue", () => {
  const warnings: string[] = []
  const wrapper = mount(DatePicker, {
    props: { page: date(1), classes: { day: "custom-day" } },
    global: { config: { warnHandler: (message) => warnings.push(message) } }
  })
  onTestFinished(() => wrapper.unmount())
  expect(wrapper.get(day(15)).classes()).toContain("custom-day")
  expect(warnings).toEqual([])
})

it("показывает високосный февраль, preview и обратный диапазон", async () => {
  const w = mount(DatePicker, { props: { page: date(1), selection: "range" } })
  onTestFinished(() => w.unmount())
  await w.get(day(29)).trigger("click")
  await w.get(day(20)).trigger("mouseenter")
  expect(w.get(day(23)).attributes("data-preview")).toBe("true")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  await w.get(day(20)).trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([[{ start: date(20), end: date(29) }]])
})
it("блокирует диапазон с недоступным днём", async () => {
  const w = mount(DatePicker, { props: { page: date(1), selection: "range", disabledDates: [date(20)] } })
  onTestFinished(() => w.unmount())
  await w.get(day(18)).trigger("click")
  await w.get(day(23)).trigger("click")
  expect(w.emitted("update:modelValue")).toBeUndefined()
})
it("навигация, ограничения, слоты и маркеры", async () => {
  const w = mount(DatePicker, {
    props: {
      page: date(1),
      minDate: date(11),
      attributes: [{ dates: date(18), dot: true, popover: { label: "<b>unsafe</b>" } }]
    },
    slots: { day: ({ day }) => "x" + day.day }
  })
  onTestFinished(() => w.unmount())
  expect(w.get(day(10)).attributes("aria-disabled")).toBe("true")
  expect(w.get(day(18)).text()).toContain("x18")
  expect(w.find("[data-date-picker-dot]").exists()).toBe(true)
  await w.get(day(18)).trigger("mouseenter")
  expect(w.html()).not.toContain("<b>unsafe</b>")
  await w.get(day(29)).trigger("keydown", { key: "ArrowRight" })
  expect(w.emitted("update:page")).toBeTruthy()
})
it("ограничивает количество выбранных дней", async () => {
  const w = mount(DatePicker, { props: { modelValue: [date(20)], selection: "multiple", maxSelected: 1 } })
  onTestFinished(() => w.unmount())
  await w.get(day(21)).trigger("click")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  await w.get(day(20)).trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([[[]]])
})
import { nextTick } from "vue"
import { constraints, decorate } from "./utils/datePattern"
import { buildGrid, shift } from "./utils/calendarGrid"
import type { CalendarRepeatRule } from "./CalendarTypes"
import Config from "fishtvue/config"
it("проверяет повторения по дням, неделям, месяцам и годам", () => {
  const matches = (repeat: CalendarRepeatRule, day: string) =>
    constraints({ timezone: "UTC", disabledDates: { repeat } })(new Date(day))
  const from = "2024-02-01"
  for (const [rule, yes, no] of [
    [{ every: "day", from, interval: 2, until: "2024-02-03" }, "2024-02-03", "2024-02-05"],
    [{ every: "week", from, interval: 2 }, "2024-02-15", "2024-02-16"],
    [{ every: "month", from }, "2024-03-01", "2024-03-02"],
    [{ every: "year", from }, "2025-02-01", "2025-03-01"],
    [{ months: [2], years: [2024], days: [-1] }, "2024-02-29", "2023-02-28"],
    [{ ordinalWeekdays: [[-1, 4]] }, "2024-02-29", "2024-02-22"],
    [{ weeks: [-1], weekdays: [4] }, "2024-02-29", "2024-02-01"],
    [{ on: [{ days: [1] }, (d: Date) => d.getUTCDate() === 3] }, "2024-02-03", "2024-02-04"]
  ] as [CalendarRepeatRule, string, string][]) {
    expect(matches(rule, yes)).toBe(true)
    expect(matches(rule, no)).toBe(false)
  }
  const blocks = constraints({
    timezone: "UTC",
    disabledDates: [{ start: from, end: "2024-02-12", repeat: { weekdays: [1] } }, (d) => d.getUTCDate() === 16]
  })
  expect(blocks(new Date(from), new Date("2024-02-06"))).toBe(true)
  expect(blocks(new Date("2024-02-13"), new Date("2024-02-15"))).toBe(false)
  expect(blocks(new Date("2024-02-16"))).toBe(true)
})
it("различает края отметки и сортирует слои", () => {
  const match = decorate(
    [
      {
        dates: { start: "2024-02-10", end: "2024-02-12" },
        highlight: { start: { class: "a" }, middle: { class: "b" }, end: { class: "c" } },
        order: 2
      },
      { key: "dot", dates: "2024-02-10", dot: true }
    ],
    "UTC"
  )
  expect(match(new Date("2024-02-10"))[0].key).toBe("dot")
  for (const [i, name] of ["a", "b", "c"].entries())
    expect(match(new Date("2024-02-1" + i)).at(-1)?.highlight).toMatchObject({ class: name })
})
it("считает ISO на границе года и ограничивает день последним числом месяца", () => {
  const d = new Date("2021-01-01")
  expect(buildGrid(d, "week", 1, true, true, "UTC")[0][0]).toMatchObject({ id: "2020-12-28", weekNumber: 53 })
  expect(buildGrid(d, "month", 7, false, false, "UTC")).toHaveLength(6)
  expect(shift(new Date("2024-01-31"), "month", 1)).toEqual(new Date("2024-02-29"))
  expect(shift(d, "day", -1)).toEqual(new Date("2020-12-31"))
})
it("открывает месяцы и годы, применяет ограничения и возвращается по Escape", async () => {
  const w = mount(DatePicker, { props: { page: date(12), minPage: date(1), maxPage: date(65) } })
  onTestFinished(() => w.unmount())
  const nav = () => w.findAll("[data-date-picker-navigation] button")
  const title = "[data-date-picker-title]"
  await w.get(title).trigger("click")
  expect(nav()[3].attributes("disabled")).toBeDefined()
  await nav()[1].trigger("click")
  expect(nav()[1].text()).toContain("–")
  await nav()[2].trigger("click")
  await nav()[0].trigger("click")
  await nav()
    .find((x) => x.text() === "2024")!
    .trigger("click")
  await nav()[5].trigger("click")
  expect(w.get(title).text()).toContain("March")
  await w.get(title).trigger("click")
  await nav()[1].trigger("click")
  await nav()[1].trigger("keydown", { key: "Escape" })
  await nav()[1].trigger("keydown", { key: "Escape" })
  expect(w.get(title).text()).toContain("March")
})
it("переключает view, страницы, свайп, номера недель и слоты", async () => {
  const w = mount(DatePicker, {
    props: {
      modelValue: date(14),
      weekNumbers: true,
      weekNumberPosition: "right-outside",
      columns: 2,
      pageTransition: "none"
    },
    slots: {
      weekNumber: ({ number }) => "w" + number,
      weekday: ({ label }) => label,
      footer: "ok",
      title: ({ title }) => title,
      prevButton: "back",
      nextButton: "go"
    }
  })
  onTestFinished(() => w.unmount())
  expect(w.findAll('[role="grid"]')).toHaveLength(2)
  await w.get("[data-date-picker-week-number]").trigger("click")
  expect(w.emitted("week-click")?.[0][0]).toHaveLength(7)
  await w.get("[data-date-picker-next-button]").trigger("click")
  await w.get("[data-date-picker-prev-button]").trigger("click")
  expect(w.emitted("update:page")).toEqual([[date(61)], [date(1)]])
  w.vm.moveToSelection()
  w.vm.setView("week")
  await nextTick()
  await nextTick()
  expect(w.findAll('[role="gridcell"]')).toHaveLength(14)
  w.vm.setView("day")
  await nextTick()
  await nextTick()
  expect(w.findAll('[role="gridcell"]')).toHaveLength(2)
  expect(w.emitted("update:view")).toEqual([["week"], ["day"]])
  await w.trigger("touchstart", { touches: [{ clientX: 120, clientY: 20 }] })
  await w.trigger("touchend", { changedTouches: [{ clientX: 10, clientY: 20 }] })
  expect(w.emitted("update:page")?.at(-1)).toEqual([date(16)])
  w.vm.moveToToday()
  w.vm.moveToSelection()
  await nextTick()
  expect(w.find(day(14)).exists()).toBe(true)
})
it("отменяет начало диапазона, меняет его с клавиатуры и ограничивает навигацию", async () => {
  const w = mount(DatePicker, {
    attachTo: document.body,
    props: { selection: "range", page: date(1), firstDayOfWeek: 1, minDate: date(1), maxDate: date(29) }
  })
  onTestFinished(() => w.unmount())
  await w.get(day(15)).trigger("click")
  await w.get(day(15)).trigger("keydown", { key: "Escape" })
  expect(w.emitted("range-preview")?.at(-1)).toEqual([null])
  await w.get(day(15)).trigger("keydown", { key: "Home" })
  await nextTick()
  expect(document.activeElement).toBe(w.get(day(12)).element)
  await w.get(day(12)).trigger("keydown", { key: "End" })
  await nextTick()
  expect(document.activeElement).toBe(w.get(day(18)).element)
  expect(w.get("[data-date-picker-next-button]").attributes("disabled")).toBeDefined()
  w.vm.moveTo(date(65))
  expect(w.emitted("update:page")).toBeUndefined()
})
it("наследует настройки DatePicker, применяет classes и связи datetime", async () => {
  const w = mount(DatePicker, {
    global: {
      plugins: [[Config, { componentsOptions: { DatePicker: { disabled: true, view: "week", timeHeader: false } } }]]
    },
    props: {
      disabled: false,
      modelValue: date(14),
      type: "datetime",
      hourCycle: "24",
      classes: { day: "test-day" },
      attributes: [
        { dates: date(14), bar: { class: "busy" }, content: { class: "event" }, highlight: { fill: "outline" } }
      ]
    }
  })
  onTestFinished(() => w.unmount())
  expect(w.findAll(".test-day")).toHaveLength(7)
  expect(w.find(".busy").exists()).toBe(true)
  expect(w.find(".event").exists()).toBe(true)
  await w.get("[data-time-picker-hours] button").trigger("keydown", { key: "ArrowUp" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2024, 1, 14, 1)]])
  await w.get(day(15)).trigger("click")
  expect(w.emitted("update:modelValue")?.at(-1)).toEqual([new Date(2024, 1, 15, 1)])
  await w.setProps({ required: true })
  w.vm.clear()
  expect(w.emitted("update:modelValue")).toHaveLength(2)
})
it("пропускает заблокированные дни и связывает подсказку с кнопкой", async () => {
  const w = mount(DatePicker, {
    attachTo: document.body,
    props: {
      page: date(1),
      disabledDates: [date(13)],
      attributes: [{ dates: date(14), popover: { label: "<b>safe</b>", interactive: true } }],
      formats: { dayPopover: "DD.MM" }
    }
  })
  onTestFinished(() => w.unmount())
  await w.get(day(12)).trigger("keydown", { key: "ArrowRight" })
  await nextTick()
  expect(document.activeElement).toBe(w.get(day(14)).element)
  const id = w.get(day(14)).attributes("aria-describedby")!
  expect(document.getElementById(id)?.textContent).toContain("<b>safe</b>")
  expect(document.getElementById(id)?.querySelector("b")).toBeNull()
  await w.get(day(14)).trigger("keydown", { key: "Escape" })
  expect(w.get(day(14)).attributes("aria-describedby")).toBeUndefined()
})
it("не переносит время на последующие дни множественного выбора", async () => {
  const w = mount(DatePicker, { props: { selection: "multiple", timeRules: "auto", modelValue: [date(12)] } })
  onTestFinished(() => w.unmount())
  await w.get(day(14)).trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([[[date(12), date(14)]]])
})

it("считает ISO по четвергу видимой недели, в том числе через границу года", () => {
  const numbers = buildGrid(new Date("2026-12-01"), "month", 7, true, true, "UTC").map((row) => row[0].weekNumber)
  expect(numbers).toEqual([49, 50, 51, 52, 53])
})
it("не выводит пустой месяц за правой границей", async () => {
  const w = mount(DatePicker, { props: { page: date(1), columns: 2, maxDate: new Date(2024, 2, 31) } })
  onTestFinished(() => w.unmount())
  expect(w.get("[data-date-picker-next-button]").attributes("disabled")).toBeDefined()
  w.vm.moveBy(1)
  expect(w.emitted("update:page")).toBeUndefined()
  await w.get('[data-date="2024-03-12"]').trigger("keydown", { key: "ArrowRight" })
  await nextTick()
  expect(w.get('[data-date="2024-03-13"]').attributes("tabindex")).toBe("0")
})
it("перемещает фокус между доступными датами на пределе multiple", async () => {
  const w = mount(DatePicker, {
    attachTo: document.body,
    props: { selection: "multiple", maxSelected: 2, modelValue: [date(12), date(16)] }
  })
  onTestFinished(() => w.unmount())
  await w.get(day(12)).trigger("keydown", { key: "ArrowRight" })
  await nextTick()
  expect(document.activeElement).toBe(w.get(day(16)).element)
})
it("соединяет фоны атрибута и выбора, сохраняя цвет профиля", () => {
  const w = mount(DatePicker, {
    props: {
      selection: "range",
      modelValue: { start: date(12), end: date(16) },
      selectionAttribute: { highlight: { color: "blue", fill: "light" } },
      attributes: [{ dates: { start: date(18), end: date(22) }, highlight: { color: "green", fill: "light" } }]
    }
  })
  onTestFinished(() => w.unmount())
  expect(w.get(day(14)).get("[data-date-picker-highlight]").classes()).toContain("bg-blue-100")
  expect(w.get(day(20)).get("[data-date-picker-highlight]").classes()).toContain("bg-green-100")
})
it("использует данные локали для начала недели и записи месяца", () => {
  const w = mount(DatePicker, {
    props: { page: date(1), locale: "ja-JP", attributes: [{ dates: date(15), popover: { label: "Meeting" } }] }
  })
  onTestFinished(() => w.unmount())
  expect(w.get("[data-date-picker-weekday]").text()).toBe("日")
  expect(w.get(day(15)).attributes("aria-label")).toContain("2月")
})
it("ставит начальную страницу во вторую колонку", () => {
  const w = mount(DatePicker, { props: { page: date(1), columns: 2, initialPagePosition: 2 } })
  onTestFinished(() => w.unmount())
  expect(w.findAll("[data-date-picker-title]").map((x) => x.text())).toEqual(["January 2024", "February 2024"])
})

it("показывает контекст недели с суточным шагом и сохраняет компактный режим", async () => {
  const w = mount(DatePicker, { props: { page: date(14), view: "day" } })
  onTestFinished(() => w.unmount())
  expect(w.findAll('[role="gridcell"]')).toHaveLength(7)
  w.vm.next()
  await nextTick()
  expect(w.get("[data-date-picker-title]").text()).toContain("15 February")
  await w.setProps({ dayContext: "day" })
  expect(w.findAll('[role="gridcell"]')).toHaveLength(1)
})
it("открывает навигацию при наведении и выносит номера за сетку", async () => {
  const w = mount(DatePicker, {
    props: { page: date(14), navVisibility: "hover", weekNumbers: true, weekNumberPosition: "left-outside" }
  })
  onTestFinished(() => w.unmount())
  expect(w.get("[data-date-picker-week-number]").classes()).toContain("absolute")
  await w.get("[data-date-picker-title]").trigger("mouseenter")
  expect(w.find("[data-date-picker-navigation]").exists()).toBe(true)
})
it("добавляет дату к стандартной подсказке", async () => {
  const w = mount(DatePicker, {
    props: { page: date(1), attributes: [{ dates: date(15), popover: { label: "Meeting" } }] }
  })
  onTestFinished(() => w.unmount())
  await w.get(day(15)).trigger("mouseenter")
  expect(w.text()).toContain("15 February 2024")
})

it("оставляет одну колонку при недостатке места для двух сеток с номерами", async () => {
  const width = window.innerWidth
  try {
    window.innerWidth = 600
    const w = mount(DatePicker, { props: { page: date(1), columns: 2, isoWeekNumbers: true } })
    onTestFinished(() => w.unmount())
    await nextTick()
    expect(w.findAll('[role="grid"]')).toHaveLength(1)
    window.innerWidth = 800
    window.dispatchEvent(new Event("resize"))
    await nextTick()
    expect(w.findAll('[role="grid"]')).toHaveLength(2)
  } finally {
    window.innerWidth = width
  }
})
it("отклоняет одинаковый день при несовместимых правилах и объясняет причину", async () => {
  const w = mount(DatePicker, {
    props: { type: "datetime", selection: "range", page: date(1), timeRules: [{ hours: 16 }, { hours: 9 }] }
  })
  onTestFinished(() => w.unmount())
  await w.get(day(15)).trigger("click")
  await w.get(day(15)).trigger("click")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  expect(w.get('[role="alert"]').text()).toContain("time")
  await w.get(day(16)).trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([
    [{ start: new Date(2024, 1, 15, 16), end: new Date(2024, 1, 16, 9) }]
  ])
  expect(w.find('[role="alert"]').exists()).toBe(false)
})
