import { nextTick } from "vue"
import { mount } from "@vue/test-utils"
import { onTestFinished, afterEach, it, expect } from "vitest"
import TimePicker from "./TimePicker.vue"
afterEach(() => {
  Reflect.deleteProperty(window, "FishtVue")
})
it("сохраняет день и меняет минуты с шагом", async () => {
  const date = new Date(2026, 11, 12, 9)
  const w = mount(TimePicker, {
    props: { modelValue: date, hourCycle: "24", timeRules: { minutes: { interval: 15 } } }
  })
  onTestFinished(() => w.unmount())
  await w.get("[data-time-picker-minutes] button").trigger("keydown", { key: "ArrowUp" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2026, 11, 12, 9, 15)]])
  expect(date.getMinutes()).toBe(0)
})
it("показывает обе границы и переключает AM/PM", async () => {
  const start = new Date(2026, 11, 12, 9)
  const end = new Date(2026, 11, 12, 22)
  const w = mount(TimePicker, { props: { modelValue: { start, end }, selection: "range", hourCycle: "12" } })
  onTestFinished(() => w.unmount())
  expect(w.findAll("[data-time-picker-hours]")).toHaveLength(2)
  await w.get("[data-time-picker-period]").trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([[{ start: new Date(2026, 11, 12, 21), end }]])
})
import Config from "fishtvue/config"
it("управляет списком клавиатурой и указателем", async () => {
  const w = mount(TimePicker, {
    attachTo: document.body,
    props: {
      modelValue: new Date(2024, 0, 1, 1, 15),
      timeRules: { minutes: [0, 15, 30, 45] },
      classes: { option: "choice" }
    }
  })
  onTestFinished(() => w.unmount())
  const control = w.get("[data-time-picker-minutes] button")
  const key = (key: string) => control.trigger("keydown", { key })
  await key("Enter")
  expect(w.findAll(".choice")).toHaveLength(4)
  await key("End")
  await key("ArrowUp")
  await key(" ")
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2024, 0, 1, 1, 30)]])
  await control.trigger("click")
  await key("Home")
  await key("Escape")
  expect(control.attributes("aria-expanded")).toBe("false")
  await control.trigger("click")
  const item = w.findAll('[role="option"]')[1]
  await item.trigger("mouseenter")
  await item.trigger("click")
  expect(w.emitted("update:modelValue")?.at(-1)).toEqual([new Date(2024, 0, 1, 1, 15)])
  await control.trigger("click")
  await key("Tab")
  expect(w.find('[role="listbox"]').exists()).toBe(false)
})
it("наследует precision, сохраняет миллисекунды и очищает значение по API", async () => {
  const w = mount(TimePicker, {
    global: {
      plugins: [
        [Config, { componentsOptions: { TimePicker: { precision: "millisecond", hourCycle: "24", disabled: true } } }]
      ]
    },
    props: { disabled: false, timezone: "UTC", modelValue: 0 },
    slots: { timeHeader: "UTC", footer: "footer" }
  })
  onTestFinished(() => w.unmount())
  expect(w.text()).toContain("UTC")
  expect(w.findAll('[role="combobox"]')).toHaveLength(4)
  await w.get("[data-time-picker-milliseconds] button").trigger("keydown", { key: "ArrowDown" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date(999)]])
  w.vm.clear()
  expect(w.emitted("update:modelValue")?.at(-1)).toEqual([null])
  w.vm.setNow()
  expect(w.emitted("update:modelValue")?.at(-1)?.[0]).toBeInstanceOf(Date)
  await w.setProps({ disabled: true, precision: "hour" })
  w.vm.setTime(0)
  expect(w.emitted("update:modelValue")).toHaveLength(3)
  expect(w.findAll('[role="combobox"]')).toHaveLength(1)
})
it("при переносе конца раньше начала сдвигает обе границы", async () => {
  const start = new Date(2024, 0, 1, 10)
  const w = mount(TimePicker, { props: { selection: "range", hourCycle: "24", modelValue: { start, end: start } } })
  onTestFinished(() => w.unmount())
  await w.findAll("[data-time-picker-hours] button")[1].trigger("keydown", { key: "ArrowDown" })
  const nine = new Date(2024, 0, 1, 9)
  expect(w.emitted("update:modelValue")).toEqual([[{ start: nine, end: nine }]])
})
it("находит допустимый час при смене половины суток", async () => {
  const w = mount(TimePicker, {
    props: { modelValue: new Date(2026, 0, 1, 9), hourCycle: "12", timeRules: { hours: [9, 17, 20] } }
  })
  onTestFinished(() => w.unmount())
  await w.get("[data-time-picker-period]").trigger("click")
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2026, 0, 1, 20)]])
})

it("сохраняет роли границ и не публикует невозможное сочетание часов", async () => {
  const start = new Date(2026, 11, 12, 9),
    end = new Date(2026, 11, 12, 18)
  const w = mount(TimePicker, {
    props: {
      modelValue: { start, end },
      selection: "range",
      hourCycle: "24",
      timeRules: [{ hours: [14, 16] }, { hours: [9, 10] }]
    }
  })
  onTestFinished(() => w.unmount())
  expect(w.findAll("[data-time-picker-hours] button").map((x) => x.text())).toEqual(["09", "18"])
  w.vm.setTime({ start: new Date(2026, 11, 12, 16), end })
  await nextTick()
  expect(w.emitted("update:modelValue")).toBeUndefined()
  expect(w.get('[role="alert"]').text()).toContain("time")
  w.vm.setTime({ start: new Date(2026, 11, 12, 16), end: new Date(2026, 11, 13, 9) })
  await nextTick()
  expect(w.emitted("update:modelValue")).toEqual([
    [{ start: new Date(2026, 11, 12, 16), end: new Date(2026, 11, 13, 9) }]
  ])
  expect(w.find('[role="alert"]').exists()).toBe(false)
})
it("пропускает несуществующий час при переходе DST в обоих направлениях", async () => {
  const w = mount(TimePicker, {
    props: { modelValue: new Date("2024-03-10T06:30Z"), timezone: "America/New_York", hourCycle: "24" }
  })
  onTestFinished(() => w.unmount())
  const hours = w.get("[data-time-picker-hours] button")
  await hours.trigger("keydown", { key: "ArrowUp" })
  expect(hours.text()).toBe("03")
  await hours.trigger("keydown", { key: "ArrowDown" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date("2024-03-10T07:30Z")], [new Date("2024-03-10T06:30Z")]])
})
it("показывает обе даты диапазона без plugin", () => {
  const w = mount(TimePicker, {
    props: {
      modelValue: { start: new Date(2026, 11, 12), end: new Date(2026, 11, 16) },
      selection: "range",
      locale: "ru"
    }
  })
  onTestFinished(() => w.unmount())
  const headers = w.findAll("[data-time-picker-header]")
  expect(headers[0].text()).toContain("Начало")
  expect(headers[0].text()).toContain("12")
  expect(headers[1].text()).toContain("16")
})

it("рисует значок времени локально без запроса к Iconify", () => {
  const w = mount(TimePicker, { props: { modelValue: new Date(2026, 11, 12) } })
  onTestFinished(() => w.unmount())
  expect(w.find("[data-time-picker-header] svg").exists()).toBe(true)
})
