import { mount } from "@vue/test-utils"
import { onTestFinished, afterEach, describe, it, expect } from "vitest"
import { nextTick } from "vue"
import Calendar from "./Calendar.vue"
import Config from "fishtvue/config"
afterEach(() => {
  Reflect.deleteProperty(window, "FishtVue")
})
const start = new Date(2026, 11, 12)
const end = new Date(2026, 11, 16)
const trigger = "[data-calendar-control]"
describe("Calendar", () => {
  it("открывается с клавиатуры, выбирает день один раз и возвращает фокус", async () => {
    const w = mount(Calendar, { attachTo: document.body, props: { label: "Дата", modelValue: start, clearable: true } })
    onTestFinished(() => w.unmount())
    const control = w.get(trigger)
    expect(control.attributes("aria-labelledby")).toBe(w.get("[data-label]").attributes("id"))
    expect(control.text()).toContain("12 December 2026")
    expect(w.find("[data-date-picker]").exists()).toBe(false)
    await control.trigger("click")
    expect(control.attributes("aria-expanded")).toBe("true")
    await w.get('[data-date="2026-12-16"]').trigger("click")
    await nextTick()
    expect(w.emitted("update:modelValue")).toEqual([[end]])
    expect(w.emitted("change:modelValue")).toEqual([[end]])
    expect(w.emitted("active")).toEqual([[true], [false]])
    expect(document.activeElement).toBe(control.element)
    w.vm.clear()
    expect(w.emitted("update:modelValue")).toEqual([[end], [null]])
    await nextTick()
    expect(control.text()).toBe("")
  })
  it("использует props перед options, не меняет модель при обновлении извне", async () => {
    const w = mount(Calendar, {
      props: { modelValue: start, closeOnSelect: false },
      global: {
        plugins: [
          [
            Config,
            {
              componentsOptions: { Calendar: { format: "DD.MM.YYYY", closeOnSelect: true, clearable: true } },
              locale: { activeLocale: "ru" }
            }
          ]
        ]
      }
    })
    onTestFinished(() => w.unmount())
    expect(w.get(trigger).text()).toBe("12.12.2026")
    await w.setProps({ format: "YYYY-MM-DD", modelValue: end })
    expect(w.get(trigger).text()).toBe("2026-12-16")
    expect(w.emitted("update:modelValue")).toBeUndefined()
    w.vm.open()
    await nextTick()
    await w.get('[data-date="2026-12-12"]').trigger("click")
    expect(w.get(trigger).attributes("aria-expanded")).toBe("true")
  })
  it("показывает footer во времени, блокирует disabled, даёт программный доступ", async () => {
    const w = mount(Calendar, {
      props: { disabled: true, type: "time" },
      slots: { footer: "Применить", before: "A", after: "B" }
    })
    onTestFinished(() => w.unmount())
    w.vm.open()
    expect(w.get(trigger).attributes("aria-expanded")).toBe("false")
    await w.setProps({ disabled: false })
    w.vm.select(start)
    w.vm.toggle()
    await nextTick()
    expect(w.text()).toContain("Применить")
    expect(w.get("[data-input-layout-before]").text()).toBe("A")
    expect(w.get("[data-input-layout-after]").text()).toBe("B")
    expect(w.emitted("update:modelValue")).toEqual([[start]])
  })
  it("мультивыбор применяет сразу", async () => {
    const w = mount(Calendar, { props: { modelValue: [start], selection: "multiple" } })
    onTestFinished(() => w.unmount())
    await w.get(trigger).trigger("click")
    await w.get('[data-date="2026-12-16"]').trigger("click")
    expect(w.emitted("update:modelValue")).toEqual([[[start, end]]])
    await w.get("[data-calendar-done]").trigger("click")
    expect(w.get(trigger).attributes("aria-expanded")).toBe("false")
  })
})
import { renderToString } from "vue/server-renderer"
import { h } from "vue"
it("рендерит поле на сервере и монтирует панель только после открытия", async () => {
  const html = await renderToString(
    h(Calendar, { modelValue: 0, timezone: "UTC", format: "YYYY-MM-DD", autoFocus: true })
  )
  expect(html).toContain("1970-01-01")
  expect(html).not.toContain("data-date-picker-grid")
})
it("синхронизирует диапазон с русской локалью и шаблонами", async () => {
  const w = mount(Calendar, {
    props: {
      locale: "ru",
      selection: "range",
      modelValue: { start, end },
      separator: "points",
      autoFocus: true,
      weekNumbers: true
    },
    slots: {
      title: (ctx) => ("title" in ctx ? "*" + ctx.title : ""),
      day: (ctx) => ("day" in ctx ? "!" + ctx.day.day : "")
    }
  })
  onTestFinished(() => w.unmount())
  await nextTick()
  expect(w.get(trigger).text()).toContain("12 декабря")
  expect(w.get("[data-date-picker-title]").text()).toContain("*декабрь")
  await w.get("[data-date-picker-week-number]").trigger("click")
  expect(w.emitted("week-click")).toHaveLength(1)
  await w.get('[data-date="2026-12-16"]').trigger("click")
  expect(w.emitted("range-preview")).toHaveLength(1)
  await w.get('[data-date="2026-12-12"]').trigger("click")
  expect(w.emitted("day-click")).toHaveLength(2)
  expect(w.emitted("update:modelValue")).toEqual([[{ start, end }]])
})
it("прокидывает навигацию через ref и закрывает при disabled", async () => {
  const w = mount(Calendar, { props: { modelValue: start, mode: "underlined", classes: { picker: "panel" } } })
  onTestFinished(() => w.unmount())
  w.vm.focus()
  w.vm.blur()
  w.vm.moveTo(end)
  await nextTick()
  await nextTick()
  expect(w.get(".panel").attributes("id")).toBe(w.get(trigger).attributes("aria-controls"))
  w.vm.moveBy(1)
  await nextTick()
  expect(w.emitted("update:page")).toEqual([[new Date(2027, 0, 1)]])
  w.vm.setView("day")
  await nextTick()
  expect(w.emitted("update:view")).toEqual([["day"]])
  w.vm.moveToToday()
  await w.setProps({ disabled: true })
  expect(w.emitted("active")).toEqual([[true], [false]])
})
it("обновляет поле datetime и сохраняет модель после закрытия по Escape", async () => {
  const w = mount(Calendar, {
    props: { modelValue: start, type: "datetime", hourCycle: "24", precision: "second", mode: "filled" }
  })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("keydown", { key: "ArrowDown" })
  await w.get("[data-time-picker-seconds] button").trigger("keydown", { key: "ArrowUp" })
  expect(w.get(trigger).text()).toContain("00:00:01")
  await w.get("[data-calendar-picker]").trigger("keydown", { key: "Escape" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2026, 11, 12, 0, 0, 1)]])
  expect(w.get(trigger).attributes("aria-expanded")).toBe("false")
})
it("сохраняет required и не принимает запрещённый программный выбор", async () => {
  const w = mount(Calendar, {
    props: { modelValue: start, required: true, disabledDates: [end], clearable: true },
    slots: { value: ({ text }: { text: string }) => "=" + text }
  })
  onTestFinished(() => w.unmount())
  w.vm.select(end)
  w.vm.clear()
  expect(w.get(trigger).text()).toBe("=12 December 2026")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  await w.setProps({ required: false, modelValue: null })
  expect(w.get(trigger).text()).toBe("=")
})
it("показывает фактическое время до явной коррекции без обратного emit", async () => {
  const w = mount(Calendar, {
    props: {
      type: "time",
      modelValue: new Date(2026, 11, 12, 10, 8),
      hourCycle: "24",
      timeRules: { minutes: { interval: 15 } }
    }
  })
  onTestFinished(() => w.unmount())
  expect(w.get(trigger).text()).toBe("10:08")
  expect(w.get(trigger).attributes("aria-invalid")).toBe("true")
  await w.setProps({ timeRules: { minutes: 30 } })
  expect(w.get(trigger).text()).toBe("10:08")
  expect(w.emitted("update:modelValue")).toBeUndefined()
})

it("не подменяет время при закрытии, исправляет до ближайшей следующей минуты по стрелке", async () => {
  const w = mount(Calendar, {
    props: {
      type: "datetime",
      modelValue: new Date(2026, 11, 12, 9, 8),
      hourCycle: "24",
      timeRules: { minutes: { interval: 15 } }
    }
  })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  expect(w.get("[data-time-picker-minutes] button").text()).toBe("08")
  await w.get("[data-calendar-done]").trigger("click")
  expect(w.get(trigger).text()).toContain("09:08")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  await w.get(trigger).trigger("click")
  await w.get("[data-time-picker-minutes] button").trigger("keydown", { key: "ArrowUp" })
  expect(w.emitted("update:modelValue")).toEqual([[new Date(2026, 11, 12, 9, 15)]])
  expect(w.get(trigger).attributes("aria-invalid")).toBe("false")
})
it.each(["datetime", "time"] as const)(
  "использует разрешённый день для первого изменения времени в %s",
  async (type) => {
    const w = mount(Calendar, { props: { type, minDate: new Date(2099, 0, 1), hourCycle: "24" } })
    onTestFinished(() => w.unmount())
    await w.get(trigger).trigger("click")
    await nextTick()
    await w.get("[data-time-picker-hours] button").trigger("keydown", { key: "ArrowUp" })
    expect(w.emitted("update:modelValue")).toEqual([[new Date(2099, 0, 1, 1)]])
    if (type === "datetime") {
      await w.get('[data-date="2099-01-07"]').trigger("click")
      expect(w.emitted("update:modelValue")?.at(-1)).toEqual([new Date(2099, 0, 7, 1)])
    }
  }
)
it("показывает черновик, сохраняет aria-selected и отменяет выбор до закрытия", async () => {
  const w = mount(Calendar, {
    attachTo: document.body,
    props: { selection: "range", modelValue: { start, end }, format: "DD.MM" }
  })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  await nextTick()
  const target = w.get('[data-date="2026-12-18"]')
  await target.trigger("click")
  await w.get('[data-date="2026-12-22"]').trigger("mouseenter")
  expect(w.get(trigger).text()).toContain("22.12")
  expect(w.emitted("update:modelValue")).toBeUndefined()
  expect(target.element.parentElement?.getAttribute("aria-selected")).toBe("false")
  expect(w.get('[data-date="2026-12-15"]').element.parentElement?.getAttribute("aria-selected")).toBe("true")
  await target.trigger("keydown", { key: "Escape" })
  expect(w.emitted("range-preview")?.at(-1)).toEqual([null])
  expect(w.get(trigger).text()).toContain("16.12")
  expect(w.get(trigger).attributes("aria-expanded")).toBe("true")
  await target.trigger("keydown", { key: "Escape" })
  expect(w.get(trigger).attributes("aria-expanded")).toBe("false")
})
it("сохраняет страницу при повторном открытии и позволяет перейти к концу", async () => {
  const w = mount(Calendar, { props: { selection: "range", modelValue: { start, end: new Date(2027, 3, 2) } } })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  await w.get("[data-date-picker-next-button]").trigger("click")
  w.vm.close()
  await nextTick()
  await w.get(trigger).trigger("click")
  expect(w.get("[data-date-picker-title]").text()).toBe("January 2027")
  w.vm.moveToSelection("end")
  await nextTick()
  expect(w.get("[data-date-picker-title]").text()).toBe("April 2027")
})
it("поддерживает открытие при наведении и явный запрет открытия мышью", async () => {
  const w = mount(Calendar, {
    attachTo: document.body,
    props: { fixWindowProps: { eventOpen: "hover", openDelay: 0 } }
  })
  onTestFinished(() => w.unmount())
  await nextTick()
  await w.get(trigger).trigger("mouseover")
  await nextTick()
  expect(w.get(trigger).attributes("aria-expanded")).toBe("true")
  w.vm.close()
  await w.setProps({ fixWindowProps: { eventOpen: "none" } })
  await w.get(trigger).trigger("click")
  expect(w.get(trigger).attributes("aria-expanded")).toBe("false")
})
it("читает маску даты и использует локаль поля для действий", async () => {
  const w = mount(Calendar, {
    props: { locale: "ru", formats: { date: "MM/DD/YYYY" }, modelValue: "12/22/2026" },
    global: { plugins: [[Config, { locale: { activeLocale: "en" } }]] }
  })
  onTestFinished(() => w.unmount())
  expect(w.get(trigger).text()).toBe("12/22/2026")
  await w.setProps({ type: "time", modelValue: start })
  await w.get(trigger).trigger("click")
  expect(w.get("[data-calendar-done]").text()).toBe("Готово")
  expect(w.get("[data-time-picker-header]").text()).toContain("Время")
})

it("не позволяет редактировать часы для уже запрещённой даты", async () => {
  const w = mount(Calendar, { props: { modelValue: start, type: "time", disabledDates: [start], hourCycle: "24" } })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  expect(w.get("[data-time-picker-hours] button").attributes("disabled")).toBeDefined()
  expect(w.get('[role="alert"]').text()).toContain("date")
  await w.setProps({ disabledDates: [] })
  expect(w.get("[data-time-picker-hours] button").attributes("disabled")).toBeUndefined()
})
it("не отправляет диапазон при несовместимых ограничениях", async () => {
  const w = mount(Calendar, {
    props: {
      type: "time",
      selection: "range",
      modelValue: { start, end: start },
      timeRules: [{ hours: [14, 16] }, { hours: [9, 10] }],
      hourCycle: "24"
    }
  })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  await w.get("[data-time-picker-hours] button").trigger("keydown", { key: "End" })
  expect(w.emitted("update:modelValue")).toBeUndefined()
  expect(w.find('[role="alert"]').exists()).toBe(true)
})
it("объединяет ограничения модели и пояс первого выбора при запрете всех дней", async () => {
  const w = mount(Calendar, {
    props: { type: "time", minDate: start, maxDate: end, disabledDates: { start, end }, timezone: "Europe/Moscow" }
  })
  onTestFinished(() => w.unmount())
  await w.get(trigger).trigger("click")
  expect(w.get("[data-time-picker-hours] button").attributes("disabled")).toBeDefined()
})
