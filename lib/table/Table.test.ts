import { mount, flushPromises } from "@vue/test-utils"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import FishtVue from "fishtvue/config"
import { addDays, format } from "date-fns"
import * as functionHandler from "fishtvue/utils/functionHandler"
import { convertToPhone, convertToNumber } from "fishtvue/utils/numberHandler"
import Table from "fishtvue/table/Table.vue"
import { TableOption, TableProps } from "fishtvue/table/Table"
import { nextTick } from "vue"
import { tailwind } from "fishtvue/theme"
import { cssComponents } from "fishtvue/component"
import Select from "fishtvue/select/Select.vue"
import Calendar from "fishtvue/calendar/Calendar.vue"
import Loading from "fishtvue/loading/Loading.vue"

describe("Table Component", () => {
  beforeAll(() => {
    // @ts-ignore
    global.IntersectionObserver = class IntersectionObserver {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    // Mock fetch globally to prevent real HTTP requests
    global.fetch = vi.fn()
  })

  beforeEach(() => {
    // Reset fetch mock before each test and set default response
    vi.mocked(global.fetch).mockClear()
    // Default mock: return empty array to prevent network errors
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => []
    } as Response)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })
  const baseData = [
    { name: "orange", color: "orange", shape: "round" },
    { name: "banana", color: "yellow", shape: "long" },
    { name: "grape", color: "purple", shape: "round" },
    { name: "pear", color: "green", shape: "pear-shaped" },
    { name: "grape", color: "purple", shape: "round" }
  ]
  describe("Table Component - Without Library Initialization", () => {
    describe("Basic usage of the component", () => {
      it("renders the table with basic data", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData
          }
        })

        // Проверяем количество строк и ячеек
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(5) // 5 строк
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(15) // 15 ячеек (5 строк * 3 столбца)

        // Проверяем отсутствие элементов интерфейса
        expect(wrapper.find("[data-table-toolbar]").exists()).toBe(false)
        expect(wrapper.find("[data-table-header]").exists()).toBe(false)
        expect(wrapper.find("[data-table-thead]").exists()).toBe(false)
        expect(wrapper.find("[data-table-tfoot]").exists()).toBe(false)
        expect(wrapper.find("[data-table-pagination]").exists()).toBe(false)
        expect(wrapper.find("[data-table-footer]").exists()).toBe(false)
      })
      it("renders the table with basic number data", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [
              [1, 2, 3],
              [10, 20, 30],
              [100, 200, 300]
            ]
          }
        })

        // Проверяем количество строк и ячеек
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(3) // 5 строк
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(9) // 15 ячеек (5 строк * 3 столбца)

        // Проверяем отсутствие элементов интерфейса
        expect(wrapper.find("[data-table-toolbar]").exists()).toBe(false)
        expect(wrapper.find("[data-table-header]").exists()).toBe(false)
        expect(wrapper.find("[data-table-thead]").exists()).toBe(false)
        expect(wrapper.find("[data-table-tfoot]").exists()).toBe(false)
        expect(wrapper.find("[data-table-pagination]").exists()).toBe(false)
        expect(wrapper.find("[data-table-footer]").exists()).toBe(false)
      })

      it("renders no data message when dataSource is empty", () => {
        const wrapper = mount(Table, {
          props: {
            emptyText: "Текст при отсутствии данных"
          }
        })

        // Проверяем, что выводится сообщение об отсутствии данных
        const noDataMessage = wrapper.find("[data-table-no-data]")
        expect(noDataMessage.exists()).toBe(true)
        expect(noDataMessage.text()).toBe("Текст при отсутствии данных")

        // Убедимся, что строки таблицы не рендерятся
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(0)
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(0)
      })
    })
    describe("Table Component - Columns", () => {
      it("renders table with basic data and default columns", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true
          }
        })

        // Проверяем количество строк и ячеек
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(5)
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(15) // 5 строк * 3 столбца

        // Проверяем, что рендерится заголовок таблицы
        expect(wrapper.find("[data-table-thead]").exists()).toBe(true)
      })

      it("renders table with specified columns", () => {
        const columns = [{ dataField: "name" }, { dataField: "shape" }, { dataField: "color" }]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns
          }
        })

        // Проверяем количество ячеек
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(5)
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(15) // 5 строк * 3 столбца
      })

      it("renders table with sortable columns", async () => {
        const columns = [
          { dataField: "name", sortable: true },
          { dataField: "shape", sortable: true },
          { dataField: "color", sortable: true }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns
          }
        })

        // Проверяем, что сортировка активна
        expect(wrapper.findAll("[data-table-thead-col-sort]").length).toBe(3)

        // Проверяем, что можно вызвать сортировку
        await wrapper.find("[data-table-thead-col-sort]").trigger("click")
        expect(wrapper.emitted("sort")).toBeTruthy()
      })

      it("renders table with filterable columns", async () => {
        const columns = [
          { dataField: "name", filterable: true },
          { dataField: "shape", filterable: true },
          { dataField: "color", filterable: true }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns
          }
        })

        // Проверяем, что фильтры активны
        expect(wrapper.findAll("[data-table-thead-col-filter]").length).toBe(3)

        // Проверяем, что фильтры работают
        const filterInput = wrapper.find("[data-table-thead-col-filter] input")
        await filterInput.setValue("orange")
        expect(wrapper.emitted("filter")).toBeTruthy()
      })

      it("renders table with custom column captions", () => {
        const columns = [
          { dataField: "name", caption: "Название" },
          { dataField: "shape", caption: "Форма" },
          { dataField: "color", caption: "Цвет" }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns
          }
        })

        // Проверяем заголовки колонок
        const headers = wrapper.findAll("[data-table-thead-col]")
        expect(headers[0].text()).toBe("Название")
        expect(headers[1].text()).toBe("Форма")
        expect(headers[2].text()).toBe("Цвет")
      })

      it("renders table with multiple column types", () => {
        const baseTypeData = [
          {
            name: "orange",
            color: "orange",
            t1: 122530000,
            t2: 4,
            date: "2023-10-13T19:09:01.833Z"
          },
          {
            name: "banana",
            color: "yellow",
            t1: 122520000,
            t2: 3,
            date: "2023-11-12T19:09:01.833Z"
          }
        ]

        const columns: TableProps["columns"] = [
          {
            dataField: "name",
            caption: "Название",
            type: "string",
            sortable: true,
            filterable: true
          },
          {
            dataField: "color",
            caption: "Цвет",
            type: "select",
            sortable: true,
            filterable: true
          },
          {
            dataField: "date",
            type: "date",
            sortable: true,
            filterable: true
          },
          {
            dataField: "t1",
            type: "number",
            mask: "price",
            sortable: true,
            filterable: true
          }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseTypeData,
            columns
          }
        })

        // Проверяем количество строк и колонок
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(2)
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(8) // 2 строки * 4 колонки

        // Проверяем наличие фильтров и сортировки для всех типов колонок
        expect(wrapper.findAll("[data-table-thead-col-filter]").length).toBe(4)
        expect(wrapper.findAll("[data-table-thead-col-sort]").length).toBe(4)
      })
    })
    describe("Table Component - Advanced Features", () => {
      it("renders table with custom cell templates", () => {
        const baseCellData = [
          { name: "orange", color: "orange", t1: true, t2: 4, date: "2023-10-13T19:09:01.833Z" },
          { name: "banana", color: "yellow", t1: false, t2: 3, date: "2023-11-12T19:09:01.833Z" }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseCellData,
            columns: [
              { dataField: "name", caption: "Название", type: "string", cellTemplate: "nameTemplate" },
              { dataField: "t2", caption: "Rating", cellTemplate: "ratingTemplate" }
            ]
          },
          slots: {
            nameTemplate: `<template #nameTemplate="{ value }">{{ value.toUpperCase() }}</template>`,
            ratingTemplate: `<template #ratingTemplate="{ value }"><span>⭐ {{ value }}</span></template>`
          }
        })

        // Проверяем отображение кастомных ячеек
        const nameCell = wrapper.find("[data-table-tbody-td]:nth-child(1)")
        expect(nameCell.text()).toBe("ORANGE")

        const ratingCell = wrapper.find("[data-table-tbody-td]:nth-child(2)")
        expect(ratingCell.text()).toBe("⭐ 4")
      })

      it("renders table with toolbar", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            toolbar: true
          },
          slots: {
            toolbar: `<div class="custom-toolbar">Custom Toolbar Content</div>`
          }
        })

        // Проверяем наличие toolbar
        const toolbar = wrapper.find("[data-table-toolbar]")
        expect(toolbar.exists()).toBe(true)
        expect(toolbar.text()).toBe("Custom Toolbar Content")
      })

      it("renders table with enabled sorting", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            sort: true
          }
        })

        // Проверяем, что сортировка активна
        expect(wrapper.findAll("[data-table-thead-col-sort]").length).toBeGreaterThan(0)

        // Проверяем событие сортировки
        await wrapper.find("[data-table-thead-col-sort]").trigger("click")
        expect(wrapper.emitted("sort")).toBeTruthy()
      })

      it("renders table with enabled filters", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            toolbar: true,
            filter: { clearAll: true, visible: true, emptyFilterText: "No data was found for your query" }
          }
        })

        // Проверяем, что фильтры отображаются
        expect(wrapper.findAll("[data-table-thead-col-filter]").length).toBeGreaterThan(0)

        // Проверяем кнопку очистки фильтров
        expect(wrapper.find("[data-table-clear-filter]").exists()).toBe(false)
        await wrapper.find("[data-table-thead-col-filter] input[data-input-control]").setValue("orange")

        // Эмулируем задержку 600ms
        vi.advanceTimersByTime(850)
        await nextTick()

        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(1)
        expect(wrapper.find("[data-table-clear-filter]").exists()).toBe(true)

        await wrapper.find("[data-table-thead-col-filter] input[data-input-control]").setValue("orange12")

        // Эмулируем задержку 600ms
        vi.advanceTimersByTime(850)
        await nextTick()

        expect(wrapper.find("[data-table-no-filter]").text()).toBe("No data was found for your query")

        // Проверяем, что событие очистки фильтров вызывается
        await wrapper.find("[data-table-clear-filter]").trigger("click")
        expect(wrapper.emitted("clear-filter")).toBeTruthy()
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("renders table with search enabled", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            searchable: true
          }
        })

        // Проверяем наличие поля поиска
        const searchInput = wrapper.find("[data-table-search] input")
        expect(searchInput.exists()).toBe(true)

        // Проверяем, что событие поиска вызывается
        await searchInput.setValue("orange")

        // Эмулируем задержку 600ms
        vi.advanceTimersByTime(850)
        await nextTick()

        expect(wrapper.emitted("search")?.[0]).toEqual(["orange"])

        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })
    describe("Table Component - Grouping and Summary", () => {
      it("renders table with grouped data", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            grouping: "color"
          }
        })

        // Проверяем наличие групп
        const groups = wrapper.findAll("[data-table-tbody-group]")
        expect(groups.length).toBe(4) // "orange", "yellow", "purple", "green"

        // Проверяем количество строк в группах
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(5) // Все строки отображаются
      })

      it("renders table with enabled summary", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            summary: true
          }
        })

        // Проверяем наличие footer с summary
        const summary = wrapper.find("[data-table-tfoot]")
        expect(summary.exists()).toBe(true)
      })

      it("renders table with isolated summary fields", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: true,
            summary: [{ dataField: "name" }]
          }
        })

        // Проверяем, что summary отображает информацию для указанных полей
        const summaryFields = wrapper.findAll("[data-table-tfoot-th]")
        expect(summaryFields.length).toBeGreaterThan(0)
        expect(summaryFields[0].text()).toContain("Кол. 5")
      })

      it("renders table with typed summary", () => {
        const baseSummaryData = [
          { name: "orange", t1: 10, t2: 20, t3: 30, date: "2023-10-13T19:09:01.833Z" },
          { name: "banana", t1: 15, t2: 25, t3: 35, date: "2023-10-14T19:09:01.833Z" },
          { name: "grape", t1: 5, t2: 15, t3: 25, date: "2023-10-15T19:09:01.833Z" }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseSummaryData,
            columns: [
              { dataField: "name", type: "string" },
              { dataField: "t1", type: "number" },
              { dataField: "t2", type: "number" },
              { dataField: "t3", type: "number" },
              { dataField: "date", type: "date" }
            ],
            summary: [
              { dataField: "name", type: "count" },
              { dataField: "t1", type: "max" },
              { dataField: "t2", type: "avg" },
              { dataField: "t3", type: "sum" },
              { dataField: "date", type: "max", dataType: "date" }
            ]
          }
        })

        // Проверяем, что summary отображает корректную информацию для каждого типа
        const summaryFields = wrapper.findAll("[data-table-tfoot-th]")
        expect(summaryFields.length).toBe(5)
        expect(summaryFields[0].text()).toContain("3") // Count
        expect(summaryFields[1].text()).toContain("15") // Max
        expect(summaryFields[2].text()).toContain("20") // Avg
        expect(summaryFields[3].text()).toContain("90") // Sum
        expect(summaryFields[4].text()).toContain("Max: 15.10.2023") // Max date
      })

      it("renders table with formatted summary fields", () => {
        const baseSummaryData = [
          { name: "orange", t1: 10, t2: 20, t3: 30, date: "2023-10-13T19:09:01.833Z" },
          { name: "banana", t1: 15, t2: 25, t3: 35, date: "2023-10-14T19:09:01.833Z" },
          { name: "grape", t1: 5, t2: 15, t3: 25, date: "2023-10-15T19:09:01.833Z" }
        ]

        const wrapper = mount(Table, {
          props: {
            dataSource: baseSummaryData,
            columns: [
              { dataField: "name", type: "string" },
              { dataField: "t1", type: "number" },
              { dataField: "t2", type: "number" },
              { dataField: "t3", type: "number" },
              { dataField: "date", type: "date" }
            ],
            summary: [
              { dataField: "name", type: "count", displayFormat: "Количество: {0}" },
              { dataField: "t1", type: "min", displayFormat: "Минимальное: {0}" },
              { dataField: "t2", type: "avg", displayFormat: "Среднее: {0}" },
              { dataField: "t3", type: "sum", displayFormat: "Сумма: {0}" },
              { dataField: "date", type: "max", displayFormat: "Максимальное: {0}" }
            ]
          }
        })

        // Проверяем форматированное отображение summary
        const summaryFields = wrapper.findAll("[data-table-tfoot-th]")
        expect(summaryFields[0].text()).toBe("Количество: 3")
        expect(summaryFields[1].text()).toBe("Минимальное: 5")
        expect(summaryFields[2].text()).toBe("Среднее: 20")
        expect(summaryFields[3].text()).toBe("Сумма: 90")
        expect(summaryFields[4].text()).toBe("Максимальное: 15.10.2023")
      })
    })
    describe("Table Component - Pagination", () => {
      const generateData = (count: number) => {
        const startDate = new Date(2023, 9, 1) // October 1, 2023
        return Array.from({ length: count }, (_, i) => {
          const currentDate = addDays(startDate, i)
          return {
            id: i + 1,
            name: `Item ${i + 1}`,
            date: format(currentDate, "yyyy-MM-dd"),
            value: i * 10
          }
        })
      }

      it("renders table with pagination enabled", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: generateData(1000),
            columns: [
              { dataField: "name" },
              { dataField: "date", type: "date" },
              { dataField: "value", type: "number" }
            ],
            pagination: true,
            visibleRows: 3
          }
        })

        // Проверяем наличие пагинации
        const pagination = wrapper.find("[data-table-pagination]")
        expect(pagination.exists()).toBe(true)

        // Проверяем количество видимых строк
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(3)
      })

      it("renders table with specific start page for pagination", async () => {
        vi.useFakeTimers()
        const data = generateData(1000)

        const wrapper = mount(Table, {
          props: {
            dataSource: data,
            columns: [
              { dataField: "name" },
              { dataField: "date", type: "date" },
              { dataField: "value", type: "number" }
            ],
            pagination: { startPage: 20 },
            visibleRows: 3
          }
        })

        await nextTick()
        // Эмулируем задержку 600ms
        vi.advanceTimersByTime(10)
        await nextTick()

        // Проверяем, что начальная страница соответствует заданной
        const firstRow = wrapper.find("[data-table-tbody-tr] [data-table-tbody-td]")
        expect(firstRow.text()).toContain("Item 58") // 20-я страница, 3 строки на страницу

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("renders table with page size selector in pagination", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: generateData(1000),
            columns: [
              { dataField: "name" },
              { dataField: "date", type: "date" },
              { dataField: "value", type: "number" }
            ],
            pagination: { pageSize: 20, pageSizes: [5, 15, 20, 50, 100, 150] },
            visibleRows: 3
          }
        })

        // Проверяем наличие селектора размеров страниц
        const SelectComponent = wrapper.find("[data-table-pagination]").findComponent({ name: "Select" })
        expect(SelectComponent.exists()).toBe(true)
        await wrapper.find("[data-pagination-selector]").trigger("click")
        expect(SelectComponent.vm.isOpenList).toBe(true)
        expect(SelectComponent.vm.value).toBe(20)

        // Проверяем смену размера страницы
        await SelectComponent.findAll("[data-select-list-item]")[3].trigger("click")
        expect(SelectComponent.vm.value).toBe(50)
        expect(wrapper.emitted("switch-page-size")).toBeTruthy()
        expect(wrapper.emitted("switch-page-size")?.[1][0]).toBe(50) // Новое значение размера страницы
      })
    })
    describe("Table Component - Resize Columns", () => {
      const generateData = (count: number) =>
        Array.from({ length: count }, (_, i) => ({
          id: i + 1,
          name: `Item ${i + 1}`,
          date: `2023-10-${String(i + 1).padStart(2, "0")}`,
          value: i * 10
        }))

      it("allows resizing columns using mouse events", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: generateData(5),
            columns: [
              { dataField: "name", width: 120, minWidth: 100, maxWidth: 200 },
              { dataField: "date", type: "date", width: 130, minWidth: 120, maxWidth: 250 },
              { dataField: "value", type: "number", width: 150 }
            ],
            resizableColumns: true
          } as TableProps
        })

        const resizeHandle = wrapper.find("[data-table-thead-col-resized] div")

        // Проверяем, что resizeHandle существует
        expect(resizeHandle.exists()).toBe(true)
        expect(wrapper.vm.widthsColumns).toEqual({ name: 120, date: 130, value: 150 })
        // Имитируем mousedown на resizeHandle
        await resizeHandle.trigger("mousedown")
        // Проверяем, что resizableColumn обновилось
        expect(wrapper.vm.resizableColumn).toBe("Col-name-0")

        // Имитируем движение мыши
        // @ts-ignore
        const moveEvent = new MouseEvent("mousemove", { clientX: 200 })
        window.dispatchEvent(moveEvent)

        // Проверяем, что ширина обновилась
        expect(wrapper.vm.widthsColumns).toEqual({ name: 200, date: 130, value: 150 }) // Исходная ширина + delta

        // Имитируем mouseup
        const upEvent = new MouseEvent("mouseup")
        window.dispatchEvent(upEvent)

        // Проверяем, что resizableColumn сбросился
        expect(wrapper.vm.resizableColumn).toBe(null)
      })

      it("respects minWidth and maxWidth constraints during resizing", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: generateData(5),
            columns: [{ dataField: "name", id: "col-name", width: 120, minWidth: 100, maxWidth: 200 }],
            resizableColumns: true
          }
        })

        const resizeHandle = wrapper.find("[data-table-thead-col-resized]")

        // Проверяем, что resizeHandle существует
        expect(resizeHandle.exists()).toBe(true)

        // Имитируем mousedown
        await resizeHandle.trigger("mousedown", { pageX: 150 })

        const instance = wrapper.vm as any

        // Имитируем движение мыши за пределы maxWidth
        const moveEventMax = new MouseEvent("mousemove", { clientX: 400 })
        window.dispatchEvent(moveEventMax)

        // Проверяем, что ширина не превышает maxWidth
        expect(instance.widthsColumns["name"]).toBe(200)

        // Имитируем движение мыши за пределы minWidth
        const moveEventMin = new MouseEvent("mousemove", { clientX: 50 })
        window.dispatchEvent(moveEventMin)

        // Проверяем, что ширина не меньше minWidth
        expect(instance.widthsColumns["name"]).toBe(100)

        // Имитируем mouseup
        const upEvent = new MouseEvent("mouseup")
        window.dispatchEvent(upEvent)

        // Проверяем, что resizableColumn сбросился
        expect(instance.resizableColumn).toBe(null)
      })
    })
    describe("Table Component - click-row and click-cell emits", () => {
      it("emits click-row when a row is clicked", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }, { dataField: "shape" }]
          }
        })

        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(5)

        // Имитируем клик по первой строке
        await rows[0].trigger("click")

        // Проверяем, что событие click-row было вызвано
        const emittedEvents = wrapper.emitted("click-row")
        expect(emittedEvents).toBeTruthy()
        expect(emittedEvents?.[0][0]).toMatchObject({
          data: baseData[0],
          indexRow: 0,
          eventEl: expect.any(HTMLElement) // Элемент строки
        })
      })

      it("emits click-cell when a cell is clicked", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [
              { dataField: "name", caption: "Name", editable: true },
              { dataField: "color", caption: "Color" },
              { dataField: "shape", caption: "Shape" }
            ]
          } as TableProps
        })

        const cells = wrapper.findAll("[data-table-tbody-td]")
        expect(cells.length).toBe(15) // 3 строки * 3 колонки

        // Имитируем клик по первой ячейке
        await cells[0].trigger("click")

        // Проверяем, что событие click-cell было вызвано
        const emittedEvents = wrapper.emitted("click-cell")
        expect(emittedEvents).toBeTruthy()
        expect(emittedEvents?.[0][0]).toMatchObject({
          column: expect.objectContaining({ dataField: "name" }),
          value: "orange",
          data: baseData[0],
          indexRow: 0,
          eventEl: expect.any(HTMLElement) // Элемент ячейки
        })

        // Проверяем, что editableCell обновился
        const instance = wrapper.vm as any
        expect(instance.editableCell).toEqual({ indexRow: 0, indexCol: 0 })
      })

      it("does not set editableCell for non-editable cells", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [
              { dataField: "name", caption: "Name" },
              { dataField: "color", caption: "Color", isEdit: false },
              { dataField: "shape", caption: "Shape" }
            ]
          }
        })

        const cells = wrapper.findAll("[data-table-tbody-td]")
        expect(cells.length).toBe(15)

        // Имитируем клик по не редактируемой ячейке
        await cells[1].trigger("click")

        // Проверяем, что editableCell не изменился
        expect(wrapper.vm.editableCell).toBeUndefined()
      })
    })
    describe("Table Component - External Methods", () => {
      it("adds a new row using addRow", async () => {
        const uuidMock = vi.spyOn(functionHandler, "generateUUID")
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }, { dataField: "shape" }]
          }
        })
        expect(wrapper.vm.addRow()).toBeNull()

        const instance = wrapper.vm as any

        // Вызываем метод addRow
        const newRow = { name: "pear new", color: "green", shape: "pear-shaped" }
        const newIndex = instance.addRow(newRow)
        await nextTick()

        // Проверяем, что строка добавлена
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(6)
        expect(wrapper.emitted("add-row")?.[0][0]).toEqual({
          value: newRow,
          index: newIndex,
          _key: uuidMock.mock.results.at(-1)?.value
        })

        // Проверяем, что новая строка добавлена на правильную позицию
        expect(instance.allData[newIndex]).toMatchObject(newRow)
      })

      it("deletes a row using deleteRow", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }, { dataField: "shape" }]
          }
        })
        expect(wrapper.vm.deleteRow()).toBeNull()

        const instance = wrapper.vm as any

        // Вызываем метод deleteRow
        const keyToDelete = wrapper.vm.allData?.[2]?.["_key"] // Удаляем вторую строку
        const deletedRow = instance.deleteRow(keyToDelete)
        await nextTick()

        // Проверяем, что строка удалена
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(4)

        // Проверяем, что удалённая строка совпадает с ожиданиями
        expect(deletedRow[0]).toMatchObject({ name: "grape", color: "purple", shape: "round", _key: keyToDelete })
      })

      it("updates a row using updateRow", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }, { dataField: "shape" }]
          }
        })
        expect(wrapper.vm.updateRow()).toBeNull()

        const instance = wrapper.vm as any

        // Вызываем метод updateRow
        const keyToUpdate = wrapper.vm.allData?.[3]?.["_key"]
        const updatedData = { color: "green" }
        const updatedRow = instance.updateRow(keyToUpdate, updatedData)
        await nextTick()

        // Проверяем, что строка обновлена
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(5)

        // Проверяем обновлённое значение
        expect(updatedRow.color).toBe("green")
      })

      it("updates a cell using updateCell", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [
              { dataField: "name", id: "col-name" },
              { dataField: "color", id: "col-color" },
              { dataField: "shape", id: "col-shape" }
            ]
          }
        })
        expect(wrapper.vm.updateCell()).toBeNull()

        const instance = wrapper.vm as any

        // Вызываем метод updateCell
        const keyToUpdate = wrapper.vm.allData?.[0]?.["_key"]
        const columnToUpdate = { dataField: "color" }
        const newValue = "blue"
        const updatedCell = instance.updateCell(keyToUpdate, columnToUpdate, newValue)
        await nextTick()
        // Проверяем, что значение ячейки обновлено
        expect(updatedCell).toBe("blue")

        // Проверяем обновление DOM
        const firstRowCells = wrapper.findAll("[data-table-tbody-tr]")[0].findAll("[data-table-tbody-td]")
        expect(firstRowCells[1].text()).toBe("blue")
      })
    })
    describe("Table Component - Style Props", () => {
      it("applies horizontal lines between rows", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            horizontalLines: true
          } as TableProps
        })

        const rows = wrapper.findAll("[data-table-tbody-td]")
        rows.forEach((row) => {
          expect(row.classes()).toContain("border-b") // Класс, добавляющий горизонтальные линии
        })
      })

      it("applies vertical lines between columns", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }],
            verticalLines: true
          } as TableProps
        })

        const cells = wrapper.findAll("[data-table-tbody-td]")
        cells.forEach((cell) => {
          expect(cell.classes()).toContain("border-r") // Класс, добавляющий вертикальные линии
        })
      })

      it("applies lines between column filters", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name", filterable: true }],
            filterLines: true
          } as TableProps
        })

        const filters = wrapper.findAll("[data-table-thead-col] > div")
        filters.forEach((filter) => {
          expect(filter.classes()).toContain("border-r") // Линии между фильтрами
        })
      })

      it("applies hover style for rows", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            classes: { rowHover: "hover:bg-neutral-100/90 dark:hover:bg-neutral-900/50" }
          } as TableProps
        })

        const rows = wrapper.findAll("[data-table-tbody-tr]")
        rows.forEach((row) => {
          expect(row.classes()).toContain("hover:bg-neutral-100/90")
          expect(row.classes()).toContain("dark:hover:bg-neutral-900/50")
        })
      })

      it("applies striped background for rows", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            stripedRows: true
          } as TableProps
        })

        const rows = wrapper.findAll("[data-table-tbody-tr]")
        rows.forEach((row) => {
          expect(row.classes()).toContain("odd:bg-white")
          // B10 (Wave 9, 2026-07-05): even:bg-neutral-50 → even:bg-surface-50 (family rename,
          // та же тональность) — см. Documentation/issues/table.md.
          expect(row.classes()).toContain("even:bg-surface-50")
        })
      })

      it("applies border radius to table", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            borderRadius: 10
          } as TableProps
        })

        const tableBody = wrapper.find("[data-table-body]")
        expect(tableBody.attributes("style")).toContain("border-radius: 10px;")
      })

      it("applies custom height to table cells", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            cellHeight: 50
          } as TableProps
        })

        const cells = wrapper.findAll("[data-table-tbody-not-cell-template]")
        cells.forEach((cell) => {
          expect(cell.attributes("style")).toContain("min-height: 50px;")
        })
      })

      it("applies custom maskQuery style", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            searchable: true,
            classes: { mark: "font-bold text-theme-700" }
          } as TableProps
        })

        // Проверяем наличие поля поиска
        const searchInput = wrapper.find("[data-table-search] input")
        expect(searchInput.exists()).toBe(true)

        // Проверяем, что событие поиска вызывается
        await searchInput.setValue("orange")

        vi.advanceTimersByTime(850)
        await nextTick()
        const highlightedText = wrapper.find("[data-table-tbody-td] [data-table-tbody-not-cell-template] div mark")
        expect(highlightedText.exists()).toBe(true)
        expect(highlightedText.text()).toBe("orange")
        expect(highlightedText.classes()).toContain("fishtvue-table")
        expect(highlightedText.classes()).toContain("font-bold")
        expect(highlightedText.classes()).toContain("text-theme-700")
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("applies custom class styles", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            toolbar: true,
            classes: {
              root: "custom-body-class",
              toolbar: "custom-toolbar-class"
            }
          } as TableProps
        })

        expect(wrapper.find("[data-table]").classes()).toContain("custom-body-class")
        expect(wrapper.find("[data-table-toolbar]").classes()).toContain("custom-toolbar-class")
      })

      it("applies custom border styles", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            classes: { border: "border-0 border-b-0 border-t-0 border-r-0" }
          } as TableProps
        })

        const tableBody = wrapper.find("[data-table-body]")
        expect(tableBody.classes()).toContain("border-0")
        expect(tableBody.classes()).toContain("border-b-0")
      })

      it("applies border styles using an object", async () => {
        const wrapper = mount(Table, {
          slots: {
            header: '<div class="slot-header">Slot header</div>'
          },
          props: {
            dataSource: baseData,
            classes: {
              borderTable: "border-red-500",
              borderHeader: "border-blue-500"
            }
          } as TableProps
        })

        const tableBody = wrapper.find("[data-table-body]")
        const header = wrapper.find("[data-table-header]")

        expect(tableBody.classes()).toContain("border-red-500")
        expect(header.classes()).toContain("border-blue-500")
      })
    })
  })
  describe("Table Component - With Library Initialization", () => {
    const createAppWithFishtVue = (options: TableOption = {}) => ({
      install(app: any) {
        app.use(FishtVue, {
          componentsOptions: {
            Table: options
          }
        })
      }
    })
    // Test with global options from library
    it("applies default options from library", () => {
      const app = createAppWithFishtVue({
        mode: "filled",
        toolbar: true,
        editable: true,
        sort: true,
        filter: true,
        grouping: "color",
        resizableColumns: false,
        pagination: false,
        searchable: true,
        visibleRows: 5,
        loadingRows: 5,
        emptyText: "No data",
        emptyColumnsText: "No column",
        loadingThreshold: 1000,
        class: "optionClass",
        classes: { root: "optionClassBody" }
      })

      const wrapper = mount(Table, {
        global: { plugins: [app] },
        props: {
          dataSource: baseData
        }
      })

      expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(5)

      expect(wrapper.vm.mode).toBe("filled")
      expect(wrapper.vm.toolbar).toBe(true)
      expect(wrapper.vm.isEditCells).toBe(true)
      expect(wrapper.vm.sort).toBe(true)
      expect(wrapper.vm.filter).toBe(true)
      expect(wrapper.vm.grouping).toBe("color")
      expect(wrapper.vm.resizableColumns).toBe(false)
      expect(wrapper.vm.pagination).toBe(false)
      expect(wrapper.vm.isSearch).toBe(true)
      expect(wrapper.vm.visibleRows).toBe(5)
      expect(wrapper.vm.loadingRows).toBe(5)
      expect(wrapper.vm.emptyText).toBe("No data")
      expect(wrapper.vm.emptyColumnsText).toBe("No column")
      expect(wrapper.vm.loadingThreshold).toBe(1000)
      expect(wrapper.vm.classBaseTable).toContain("optionClass")
      // bag `styles` снят в 1.0.0 — остался только его безклассовый остаток `settings`.
      expect(wrapper.vm.settings).toEqual({
        width: "",
        height: "",
        stripedRows: false,
        horizontalLines: true,
        verticalLines: false,
        filterLines: false,
        cellHeight: undefined,
        borderRadius: 7,
        defaultColumnWidth: undefined
      })
    })
  })
  describe("Table Component - Audit: XSS / cleanup / a11y / unstyled", () => {
    const XSS = "<img src=x onerror=alert(1)>"
    // unstyled инициализируется через window.FishtVue fallback при install — чистим, чтобы
    // не утекало в соседние тесты/файлы (см. memory: window.FishtVue leak across Vitest files).
    afterEach(() => {
      try {
        // @ts-ignore
        delete window.FishtVue
      } catch {
        // @ts-ignore
        window.FishtVue = undefined
      }
    })

    describe("Issue 1 — XSS via v-html", () => {
      it("does not render raw HTML from cell data (cell content)", () => {
        const wrapper = mount(Table, {
          props: { dataSource: [{ name: XSS }], columns: [{ dataField: "name" }] }
        })
        expect(wrapper.find("[data-table-tbody-td] img").exists()).toBe(false)
        expect(wrapper.find("[data-table-tbody-not-cell-template]").text()).toContain("<img")
      })

      it("renders search highlight via <mark> text-node, not v-html <span>", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: { dataSource: baseData, searchable: true, classes: { mark: "font-bold text-theme-700" } } as TableProps
        })
        await wrapper.find("[data-table-search] input").setValue("orange")
        vi.advanceTimersByTime(850)
        await nextTick()
        const cell = wrapper.find("[data-table-tbody-td] [data-table-tbody-not-cell-template] div")
        const mark = cell.find("mark")
        expect(mark.exists()).toBe(true)
        expect(mark.text()).toBe("orange")
        expect(mark.classes()).toContain("font-bold")
        expect(mark.classes()).toContain("text-theme-700")
        // нет инъекции через v-html span
        expect(cell.find("span").exists()).toBe(false)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("does not highlight cells without an active query", () => {
        const wrapper = mount(Table, {
          props: { dataSource: baseData, columns: [{ dataField: "name" }] }
        })
        expect(wrapper.find("[data-table-tbody-not-cell-template] mark").exists()).toBe(false)
        expect(wrapper.find("[data-table-tbody-td]").text()).toBe("orange")
      })

      it("renders noData message as text, not HTML", () => {
        const wrapper = mount(Table, { props: { dataSource: [], emptyText: XSS } })
        const el = wrapper.find("[data-table-no-data]")
        expect(el.exists()).toBe(true)
        expect(el.find("img").exists()).toBe(false)
        expect(el.text()).toContain("<img")
      })

      it("renders noColumn message as text, not HTML", () => {
        const wrapper = mount(Table, { props: { dataSource: [{}], emptyColumnsText: XSS } })
        const el = wrapper.find("[data-table-no-column]")
        expect(el.exists()).toBe(true)
        expect(el.find("img").exists()).toBe(false)
      })

      it("renders noFilter message as text, not HTML", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name", filterable: true }],
            filter: { emptyFilterText: XSS }
          } as TableProps
        })
        await wrapper.find("[data-table-thead-col-filter] input").setValue("zzz-nomatch")
        vi.advanceTimersByTime(50)
        await nextTick()
        const el = wrapper.find("[data-table-no-filter]")
        expect(el.exists()).toBe(true)
        expect(el.find("img").exists()).toBe(false)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("renders summary as text, not HTML", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [{ t1: 1 }, { t1: 2 }],
            columns: [{ dataField: "t1", type: "number" }],
            summary: [{ dataField: "t1", type: "sum", displayFormat: `${XSS}{0}` }]
          } as TableProps
        })
        const tfoot = wrapper.find("[data-table-tfoot]")
        expect(tfoot.exists()).toBe(true)
        expect(tfoot.find("img").exists()).toBe(false)
        expect(tfoot.text()).toContain("<img")
      })

      it("allows custom HTML only via explicit empty slot", () => {
        const wrapper = mount(Table, {
          props: { dataSource: [] },
          slots: { empty: "<div class='my-empty'>Nothing</div>" }
        })
        expect(wrapper.find("[data-table-no-data] .my-empty").exists()).toBe(true)
      })

      it("supports #empty-columns slot", () => {
        const wrapper = mount(Table, {
          props: { dataSource: [{}] },
          slots: { "empty-columns": "<div class='my-noc'>No columns</div>" }
        })
        expect(wrapper.find("[data-table-no-column] .my-noc").exists()).toBe(true)
      })

      it("supports #empty-filter slot", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: { dataSource: baseData, columns: [{ dataField: "name", filterable: true }] } as TableProps,
          slots: { "empty-filter": "<div class='my-nof'>No filter</div>" }
        })
        await wrapper.find("[data-table-thead-col-filter] input").setValue("zzz-nomatch")
        vi.advanceTimersByTime(50)
        await nextTick()
        expect(wrapper.find("[data-table-no-filter] .my-nof").exists()).toBe(true)
        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })

    describe("Issue 2 — observer / listener cleanup on unmount", () => {
      it("disconnects IntersectionObserver and removes window listeners on unmount", async () => {
        const disconnectSpy = vi.spyOn(global.IntersectionObserver.prototype, "disconnect")
        const removeSpy = vi.spyOn(window, "removeEventListener")
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name", width: 120 }],
            resizableColumns: true
          } as TableProps
        })
        // начинаем drag-resize → добавляются window mousemove/mouseup
        await wrapper.find("[data-table-thead-col-resized]").trigger("mousedown")
        wrapper.unmount()
        expect(disconnectSpy).toHaveBeenCalled()
        expect(removeSpy).toHaveBeenCalledWith("mousemove", expect.any(Function))
        expect(removeSpy).toHaveBeenCalledWith("mouseup", expect.any(Function))
      })
    })

    describe("Issue 8 — caption + scope", () => {
      it("renders <caption> from the caption prop (sr-only)", () => {
        const wrapper = mount(Table, { props: { dataSource: baseData, caption: "Fruit inventory" } as TableProps })
        const cap = wrapper.find("caption[data-table-caption]")
        expect(cap.exists()).toBe(true)
        expect(cap.text()).toBe("Fruit inventory")
        expect(cap.classes()).toContain("sr-only")
      })

      it("renders #caption slot over the prop", () => {
        const wrapper = mount(Table, {
          props: { dataSource: baseData },
          slots: { caption: "<span class='cap'>Custom</span>" }
        })
        expect(wrapper.find("caption[data-table-caption] .cap").exists()).toBe(true)
      })

      it("does not render <caption> without prop or slot", () => {
        const wrapper = mount(Table, { props: { dataSource: baseData } })
        expect(wrapper.find("caption[data-table-caption]").exists()).toBe(false)
      })

      it("keeps scope=col on header cells", () => {
        const wrapper = mount(Table, { props: { dataSource: baseData, columns: true } as TableProps })
        const headers = wrapper.findAll("[data-table-thead-col]")
        expect(headers.length).toBeGreaterThan(0)
        headers.forEach((th) => expect(th.attributes("scope")).toBe("col"))
      })
    })

    describe("Issue 9 — aria-live results announcement", () => {
      it("renders a polite sr-only live region reflecting the result count", () => {
        const wrapper = mount(Table, {
          props: { dataSource: baseData },
          global: { plugins: [[FishtVue as any, {}]] }
        })
        const live = wrapper.find("[data-table-aria-live]")
        expect(live.exists()).toBe(true)
        expect(live.attributes("aria-live")).toBe("polite")
        expect(live.attributes("aria-atomic")).toBe("true")
        expect(live.classes()).toContain("sr-only")
        expect(live.text()).toBe("Results: 5")
      })

      it("announces one / none after filtering", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: { dataSource: baseData, columns: [{ dataField: "name", filterable: true }] } as TableProps,
          global: { plugins: [[FishtVue as any, {}]] }
        })
        await wrapper.find("[data-table-thead-col-filter] input").setValue("orange")
        vi.advanceTimersByTime(50)
        await nextTick()
        expect(wrapper.find("[data-table-aria-live]").text()).toBe("1 result")
        await wrapper.find("[data-table-thead-col-filter] input").setValue("zzz-nomatch")
        vi.advanceTimersByTime(50)
        await nextTick()
        expect(wrapper.find("[data-table-aria-live]").text()).toBe("No results")
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("localizes the results count via Russian pluralization (Wave 3.5)", () => {
        const wrapper = mount(Table, {
          props: { dataSource: baseData },
          global: { plugins: [[FishtVue as any, { locale: { defaultLocale: "ru" } }]] }
        })
        // 5 rows → Russian "many" form: "5 результатов".
        expect(wrapper.find("[data-table-aria-live]").text()).toBe("5 результатов")
      })
    })

    describe("Issue 6 — unstyled", () => {
      it("respects unstyled: true via Component.setStyle guard", () => {
        const styled = mount(Table, { props: { dataSource: baseData } })
        expect(styled.find("[data-table]").classes()).toContain("fishtvue-table")

        const wrapper = mount(Table, {
          global: { plugins: [[FishtVue, { unstyled: true }] as any] },
          props: { dataSource: baseData }
        })
        expect(wrapper.find("[data-table]").classes()).not.toContain("fishtvue-table")
      })
    })
  })
  describe("Table Component - Virtualization (Issue 4)", () => {
    const genRows = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `Item ${i}`, id: i }))
    // jsdom не считает layout — мокаем viewport-высоту scroll-контейнера и scrollTop.
    const setViewport = async (wrapper: any, { scrollTop = 0, clientHeight = 0 } = {}) => {
      const el = wrapper.find("[data-table-viewport]").element as HTMLElement
      Object.defineProperty(el, "clientHeight", { value: clientHeight, configurable: true })
      el.scrollTop = scrollTop
      await wrapper.find("[data-table-viewport]").trigger("scroll")
      await nextTick()
      return el
    }

    it("auto-enables virtualization for large client-side tables", () => {
      const wrapper = mount(Table, { props: { dataSource: genRows(500) } })
      const rendered = wrapper.findAll("[data-table-tbody-tr]").length
      expect(rendered).toBeGreaterThan(0)
      expect(rendered).toBeLessThan(500) // окно, не весь список
      expect(wrapper.find("[data-table-virtual-spacer-bottom]").exists()).toBe(true)
      expect(wrapper.find("[data-table-element]").attributes("aria-rowcount")).toBe("500")
    })

    it("opt-out via :virtual=false renders all rows (legacy)", () => {
      const wrapper = mount(Table, { props: { dataSource: genRows(500), virtual: false } as TableProps })
      expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(500)
      expect(wrapper.find("[data-table-virtual-spacer-top]").exists()).toBe(false)
      expect(wrapper.find("[data-table]").attributes("aria-rowcount")).toBeUndefined()
    })

    it("force-enables via :virtual=true below threshold", () => {
      const wrapper = mount(Table, { props: { dataSource: genRows(10), virtual: true } as TableProps })
      expect(wrapper.find("[data-table-element]").attributes("aria-rowcount")).toBe("10")
    })

    // Три opt-out-условия проверяются отдельными it(), а не одним: каждый mount на 500 строк
    // рендерится без virtual-окна (это и есть суть проверки) и стоит ~0.5-2s в jsdom. Собранные
    // в один тест, они выбирали почти весь testTimeout (5000ms) и падали по timeout при нагрузке
    // на машину. Раздельные it() дают каждому случаю собственный бюджет времени.
    it("does NOT virtualize with grouping", () => {
      const grouped = mount(Table, {
        props: { dataSource: genRows(500), grouping: "name" } as TableProps
      })
      expect(grouped.find("[data-table]").attributes("aria-rowcount")).toBeUndefined()
    })

    it("does NOT virtualize with pagination", () => {
      const paged = mount(Table, {
        props: { dataSource: genRows(500), pagination: true, visibleRows: 3 } as TableProps
      })
      expect(paged.find("[data-table]").attributes("aria-rowcount")).toBeUndefined()
    })

    it("does NOT virtualize with asyncData:true", () => {
      const asyncTrue = mount(Table, { props: { dataSource: genRows(500), asyncData: true } as TableProps })
      expect(asyncTrue.find("[data-table]").attributes("aria-rowcount")).toBeUndefined()
    })

    it("shifts the window and top spacer on scroll (rowHeight math)", async () => {
      const wrapper = mount(Table, {
        props: { dataSource: genRows(500), virtual: { rowHeight: 50, overscan: 5 } } as TableProps
      })
      await setViewport(wrapper, { scrollTop: 0, clientHeight: 200 })
      const firstBefore = wrapper.find("[data-table-tbody-tr] [data-table-tbody-td]").text()

      await setViewport(wrapper, { scrollTop: 1000, clientHeight: 200 })
      // startIndex = floor(1000/50) - overscan(5) = 15 -> topPad = 15*50 = 750
      expect(wrapper.find("[data-table-virtual-spacer-top]").attributes("style")).toContain("750px")
      const firstAfter = wrapper.find("[data-table-tbody-tr] [data-table-tbody-td]").text()
      expect(firstAfter).not.toBe(firstBefore)
      expect(firstAfter).toContain("Item 15")
    })

    it("emits click-row with the absolute index after scrolling", async () => {
      const wrapper = mount(Table, {
        props: { dataSource: genRows(500), virtual: { rowHeight: 50, overscan: 5 } } as TableProps
      })
      await setViewport(wrapper, { scrollTop: 1000, clientHeight: 200 })
      await wrapper.find("[data-table-tbody-tr]").trigger("click")
      const payload = wrapper.emitted("click-row")?.[0]?.[0] as any
      expect(payload).toBeTruthy()
      // первая отрисованная строка = startIndex; data.name должна совпасть с absolute index
      expect(payload.data.name).toBe(`Item ${payload.indexRow}`)
      expect(payload.indexRow).toBe(15)
    })

    it("removes the scroll listener on unmount", () => {
      const wrapper = mount(Table, { props: { dataSource: genRows(500) } })
      const el = wrapper.find("[data-table-viewport]").element as HTMLElement
      const removeSpy = vi.spyOn(el, "removeEventListener")
      wrapper.unmount()
      expect(removeSpy).toHaveBeenCalledWith("scroll", expect.any(Function))
    })
  })
  describe("Table Component - Coverage (Issue 7)", () => {
    const fruits = [
      { name: "orange", color: "orange", shape: "round" },
      { name: "banana", color: "yellow", shape: "long" },
      { name: "grape", color: "purple", shape: "round" }
    ]

    describe("edit-cell editors", () => {
      it("opens Input editor, saves via change:model-value, emits before/after-edit-cell", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            editable: true,
            columns: [{ dataField: "name", type: "string", editable: true }]
          } as TableProps
        })
        await wrapper.findAll("[data-table-tbody-td]")[0].trigger("click")
        await nextTick()
        const input = wrapper.findComponent({ name: "Input" })
        expect(input.exists()).toBe(true)
        input.vm.$emit("change:model-value", "kiwi")
        await nextTick()
        expect(wrapper.emitted("before-edit-cell")).toBeTruthy()
        expect(wrapper.emitted("after-edit-cell")).toBeTruthy()
        expect((wrapper.vm as any).allData[0].name).toBe("kiwi")
      })

      it("cancels the editor on active=false (clearEditableCell)", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            editable: true,
            columns: [{ dataField: "name", type: "string", editable: true }]
          } as TableProps
        })
        await wrapper.findAll("[data-table-tbody-td]")[0].trigger("click")
        await nextTick()
        wrapper.findComponent({ name: "Input" }).vm.$emit("active", false)
        await nextTick()
        expect((wrapper.vm as any).editableCell).toBeNull()
      })

      it("renders Select and Calendar editors for select/date columns", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [{ role: "admin", born: new Date("2020-01-01") }],
            editable: true,
            columns: [
              { dataField: "role", type: "select", editable: true },
              { dataField: "born", type: "date", editable: true }
            ]
          } as TableProps
        })
        const cells = wrapper.findAll("[data-table-tbody-td]")
        await cells[0].trigger("click")
        await nextTick()
        const selectEditor = wrapper.findComponent({ name: "Select" })
        expect(selectEditor.exists()).toBe(true)
        // fire editor handlers: @update:model-value → updateCell, @active(false) → clearEditableCell
        selectEditor.vm.$emit("update:model-value", "user")
        selectEditor.vm.$emit("active", false)
        await nextTick()
        expect((wrapper.vm as any).allData[0].role).toBe("user")

        await cells[1].trigger("click")
        await nextTick()
        const calendarEditor = wrapper.findComponent({ name: "Calendar" })
        expect(calendarEditor.exists()).toBe(true)
        expect(calendarEditor.props("selection")).toBe("single")
        calendarEditor.vm.$emit("update:model-value", new Date("2021-02-02"))
        calendarEditor.vm.$emit("active", false)
        await nextTick()
        expect((wrapper.vm as any).editableCell).toBeNull()
      })
    })

    describe("setCell masks + setCellValue", () => {
      it("applies phone/number/price masks and setCellValue callback", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [{ phone: "1234567890", num: 1234567, price: 1234567, custom: "v" }],
            columns: [
              { dataField: "phone", type: "string", mask: "phone" },
              { dataField: "num", type: "number", mask: "number" },
              { dataField: "price", type: "number", mask: "price" },
              { dataField: "custom", setCellValue: (_c: any, v: any) => `X:${v}` }
            ]
          } as TableProps
        })
        const cells = wrapper.findAll("[data-table-tbody-td]")
        expect(cells[0].text()).toBe(convertToPhone("1234567890"))
        expect(cells[1].text()).toBe(convertToNumber(1234567, 20, 0, ""))
        expect(cells[2].text()).toBe(convertToNumber(1234567, 20, 0, " "))
        expect(cells[3].text()).toBe("X:v")
      })
    })

    describe("isEqualsValue select / date filtering", () => {
      it("filters a select column by array value", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: { dataSource: fruits, columns: [{ dataField: "color", type: "select" }] } as TableProps
        })
        ;(wrapper.vm as any).filtering("color", ["orange"])
        vi.advanceTimersByTime(20)
        await nextTick()
        expect((wrapper.vm as any).dataSource.length).toBe(1)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("filters a date column by Date and by range", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: [{ d: new Date("2023-10-13") }, { d: new Date("2023-11-20") }],
            columns: [{ dataField: "d", type: "date" }]
          } as TableProps
        })
        ;(wrapper.vm as any).filtering("d", new Date("2023-10-13"))
        vi.advanceTimersByTime(20)
        await nextTick()
        expect((wrapper.vm as any).dataSource.length).toBe(1)
        ;(wrapper.vm as any).filtering("d", [new Date("2023-11-20")])
        vi.advanceTimersByTime(20)
        await nextTick()
        expect((wrapper.vm as any).dataSource.map((item: { d: Date }) => item.d)).toEqual([new Date("2023-11-20")])
        ;(wrapper.vm as any).filtering("d", [])
        vi.advanceTimersByTime(20)
        await nextTick()
        expect((wrapper.vm as any).dataSource.length).toBe(2)
        ;(wrapper.vm as any).filtering("d", { start: new Date("2023-10-01"), end: new Date("2023-12-31") })
        vi.advanceTimersByTime(20)
        await nextTick()
        expect((wrapper.vm as any).dataSource.length).toBe(2)
        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })

    describe("setSummary string / date branches", () => {
      it("computes min/max/avg for string and min for date", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [
              { t1: "aa", t2: "aa", t3: "aa", d: new Date("2023-01-01") },
              { t1: "bbbb", t2: "bbbb", t3: "bbbb", d: new Date("2023-12-31") }
            ],
            columns: [
              { dataField: "t1", type: "string" },
              { dataField: "t2", type: "string" },
              { dataField: "t3", type: "string" },
              { dataField: "d", type: "date" }
            ],
            summary: [
              { dataField: "t1", type: "min", displayFormat: "min:{0}" },
              { dataField: "t2", type: "max", displayFormat: "max:{0}" },
              { dataField: "t3", type: "avg", displayFormat: "avg:{0}" },
              { dataField: "d", type: "min", displayFormat: "dmin:{0}" }
            ]
          } as TableProps
        })
        const sums = wrapper.findAll("[data-table-tfoot-th]")
        expect(sums.length).toBe(4)
        expect(sums[0].text()).toBe("min:aa") // min by length
        expect(sums[1].text()).toBe("max:bbbb") // max by length
        expect(sums[2].text()).toContain("avg:") // round(mean length)
        expect(sums[3].text()).toContain("dmin:")
      })
    })

    describe("loading-timeout (lengthData > loadingThreshold)", () => {
      it("toggles loading on sort / filter / search", () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            loadingThreshold: 2,
            columns: [{ dataField: "name", type: "string" }]
          } as TableProps
        })
        const vm = wrapper.vm as any
        for (const run of [() => vm.searching("a"), () => vm.sorting("name"), () => vm.filtering("name", "a")]) {
          run()
          expect(vm.isLoading).toBe(true)
          vi.advanceTimersByTime(850)
          expect(vm.isLoading).toBe(false)
        }
        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })

    describe("clearFilter + column.onClick", () => {
      it("clearFilter resets query and emits clear-filter", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            filter: { clearAll: true },
            columns: [{ dataField: "name", type: "string" }]
          } as TableProps
        })
        const vm = wrapper.vm as any
        vm.searching("or")
        vi.advanceTimersByTime(20)
        await nextTick()
        vm.clearFilter()
        vi.advanceTimersByTime(20)
        await nextTick()
        expect(wrapper.emitted("clear-filter")).toBeTruthy()
        expect(vm.queryTable).toBe("")
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("invokes column.onClick on cell click", async () => {
        const onClick = vi.fn()
        const wrapper = mount(Table, {
          props: { dataSource: fruits, columns: [{ dataField: "name", onClick }] } as TableProps
        })
        await wrapper.findAll("[data-table-tbody-td]")[0].trigger("click")
        expect(onClick).toHaveBeenCalled()
        expect(onClick.mock.calls[0][2]).toBe(0) // indexRow
      })
    })

    describe("configuration & style variants", () => {
      it("resolves object-form configs (toolbar/sort/filter/grouping/pagination) in filled mode", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            mode: "filled",
            toolbar: { visible: true, searchable: true },
            sort: { visible: true, icon: "Bars" },
            filter: { visible: true, clearAll: true },
            grouping: { groupField: "color", visible: true },
            pagination: {
              visible: true,
              pageSize: 2,
              pageSizes: [2, 5],
              infoText: true,
              pageSizeSelector: true
            },
            searchable: true,
            columns: [{ dataField: "name", sortable: true, filterable: true }, { dataField: "color" }]
          } as TableProps
        })
        vi.advanceTimersByTime(50)
        await nextTick()
        expect(wrapper.vm.isGroup).toBe(true)
        expect(wrapper.vm.isSort).toBe(true)
        expect(wrapper.vm.isFilter).toBe(true)
        expect(wrapper.vm.isPagination).toBe(true)
        expect(wrapper.vm.isVisibleToolbar).toBe(true)
        expect(wrapper.find("[data-table-thead]").exists()).toBe(true)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("applies full display settings (filled, striped, lines, borders, dimensions)", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            mode: "filled",
            stripedRows: true,
            width: 320,
            height: 400,
            borderRadius: 10,
            verticalLines: true,
            horizontalLines: false,
            filterLines: true,
            cellHeight: 30,
            classes: {
              rowActive: "bg-surface-100/90 dark:bg-surface-900/50",
              rowHover: "hover:bg-surface-100/90 dark:hover:bg-surface-900/50",
              border: "border-x",
              borderTable: "border-y",
              borderHead: "border-t",
              borderCell: "border-b"
            },
            columns: [{ dataField: "name", filterable: true, sortable: true }, { dataField: "color" }]
          } as TableProps
        })
        vi.advanceTimersByTime(550)
        await nextTick()
        expect(wrapper.find("[data-table]").exists()).toBe(true)
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(3)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("applies striping per mode (underlined / outlined)", () => {
        for (const mode of ["underlined", "outlined"] as const) {
          const wrapper = mount(Table, {
            props: {
              dataSource: fruits,
              mode,
              stripedRows: true,
              columns: [{ dataField: "name" }]
            } as TableProps
          })
          expect(wrapper.vm.mode).toBe(mode)
          expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(3)
        }
      })

      it("renders date and select typed cells + filter editors", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [{ when: new Date("2023-05-01"), role: "admin" }],
            columns: [
              { dataField: "when", type: "date", filterable: true },
              { dataField: "role", type: "select", filterable: true }
            ]
          } as TableProps
        })
        // date/select cells render (setCell date→formatDate, select→toMask)
        expect(wrapper.findAll("[data-table-tbody-td]").length).toBe(2)
        // filter editors: Calendar (date) + Select (select) in the header
        expect(wrapper.findComponent({ name: "Calendar" }).exists()).toBe(true)
        expect(wrapper.findComponent({ name: "Select" }).exists()).toBe(true)
      })

      it("marks the clicked row active (classTr active branch)", async () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            classes: { rowActive: "bg-surface-100/90 dark:bg-surface-900/50" },
            columns: [{ dataField: "name" }]
          } as TableProps
        })
        const row = wrapper.findAll("[data-table-tbody-tr]")[1]
        await row.trigger("click")
        await nextTick()
        expect(wrapper.vm.activeRow).toContain("-1")
      })

      it("covers loading ternary branches (empty/null query, sort toggle, filter null/empty)", () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            loadingThreshold: 2,
            columns: [{ dataField: "name", type: "string" }]
          } as TableProps
        })
        const vm = wrapper.vm as any
        for (const run of [
          () => vm.searching(""),
          () => vm.searching(null),
          () => vm.sorting("name", "asc"),
          () => vm.sorting("name"),
          () => vm.filtering("name", null),
          () => vm.filtering("name", "")
        ]) {
          run()
          vi.advanceTimersByTime(850)
        }
        expect(vm.isLoading).toBe(false)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("isEqualsValue number + select-string, and renders a null cell", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: [
              { n: 5, c: "a", x: null },
              { n: 6, c: "ab", x: "y" }
            ],
            columns: [
              { dataField: "n", type: "number" },
              { dataField: "c", type: "select" },
              { dataField: "x", type: "string" }
            ]
          } as TableProps
        })
        const vm = wrapper.vm as any
        vm.filtering("n", "5") // number branch (=== Number(value))
        vi.advanceTimersByTime(20)
        await nextTick()
        expect(vm.dataSource.length).toBe(1)
        vm.filtering("n", null)
        vi.advanceTimersByTime(20)
        await nextTick()
        vm.filtering("c", "ab") // select non-array → String.includes
        vi.advanceTimersByTime(20)
        await nextTick()
        expect(vm.dataSource.length).toBe(1)
        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("setSummary count(select) / sum(number) / max(date)", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: [
              { a: "x", n: 10, d: new Date("2023-01-01") },
              { a: "y", n: 20, d: new Date("2023-06-01") }
            ],
            columns: [
              { dataField: "a", type: "select" },
              { dataField: "n", type: "number" },
              { dataField: "d", type: "date" }
            ],
            summary: [
              { dataField: "a", type: "count", displayFormat: "c:{0}" },
              { dataField: "n", type: "sum", displayFormat: "s:{0}" },
              { dataField: "d", type: "max", displayFormat: "mx:{0}" }
            ]
          } as TableProps
        })
        const sums = wrapper.findAll("[data-table-tfoot-th]")
        expect(sums.length).toBe(3)
        expect(sums[0].text()).toBe("c:2")
        expect(sums[1].text()).toBe("s:30")
        expect(sums[2].text()).toContain("mx:")
      })

      it("resolves string-form aspect-ключи (border/rowActive/rowHover) + string width/height", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: fruits,
            width: "50%",
            height: "10rem",
            classes: {
              border: "border-red-500",
              rowActive: "bg-active",
              rowHover: "hover:bg-hover"
            },
            columns: [{ dataField: "name" }]
          } as TableProps
        })
        expect(wrapper.find("[data-table]").exists()).toBe(true)
        expect(wrapper.vm.settings.width).toBe("50%")
        expect(wrapper.vm.settings.height).toBe("10rem")
      })
    })
  })
  describe("Table Component - asyncData Feature", () => {
    describe("Mode 1: asyncData = true (Boolean mode)", () => {
      it("disables client-side sorting when asyncData is true", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            asyncData: true,
            columns: [
              { dataField: "name", sortable: true },
              { dataField: "color", sortable: true }
            ]
          }
        })

        await nextTick()
        const initialRows = wrapper.findAll("[data-table-tbody-tr]")
        const initialFirstRowText = initialRows[0].text()

        // Вызываем сортировку
        await wrapper.findAll("[data-table-thead-col-sort]")[0].trigger("click")
        vi.advanceTimersByTime(850)
        await nextTick()

        // Проверяем, что данные НЕ отсортировались на клиенте
        const afterSortRows = wrapper.findAll("[data-table-tbody-tr]")
        expect(afterSortRows[0].text()).toBe(initialFirstRowText)

        // Но событие должно быть отправлено
        expect(wrapper.emitted("sort")).toBeTruthy()

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("disables client-side filtering when asyncData is true", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            asyncData: true,
            columns: [
              { dataField: "name", filterable: true },
              { dataField: "color", filterable: true }
            ]
          }
        })

        await nextTick()
        const initialRowsCount = wrapper.findAll("[data-table-tbody-tr]").length

        // Применяем фильтр
        const filterInput = wrapper.find("[data-table-thead-col-filter] input")
        await filterInput.setValue("orange")
        vi.advanceTimersByTime(850)
        await nextTick()

        // Проверяем, что данные НЕ отфильтровались на клиенте
        const afterFilterRowsCount = wrapper.findAll("[data-table-tbody-tr]").length
        expect(afterFilterRowsCount).toBe(initialRowsCount)

        // Но событие должно быть отправлено
        expect(wrapper.emitted("filter")).toBeTruthy()

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("disables client-side search when asyncData is true", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            asyncData: true,
            searchable: true
          }
        })

        await nextTick()
        const initialRowsCount = wrapper.findAll("[data-table-tbody-tr]").length

        // Выполняем поиск
        const searchInput = wrapper.find("[data-table-search] input")
        await searchInput.setValue("orange")
        vi.advanceTimersByTime(850)
        await nextTick()

        // Проверяем, что данные НЕ отфильтровались на клиенте
        const afterSearchRowsCount = wrapper.findAll("[data-table-tbody-tr]").length
        expect(afterSearchRowsCount).toBe(initialRowsCount)

        // Но событие должно быть отправлено
        expect(wrapper.emitted("search")).toBeTruthy()

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("disables client-side pagination slicing when asyncData is true", async () => {
        const largeData = Array.from({ length: 50 }, (_, i) => ({
          name: `Item ${i + 1}`,
          color: "blue",
          id: i + 1
        }))

        const wrapper = mount(Table, {
          props: {
            dataSource: largeData,
            asyncData: true,
            total: 50,
            pagination: { pageSize: 10 },
            columns: [{ dataField: "name" }, { dataField: "color" }]
          }
        })

        await nextTick()

        // В режиме asyncData = true пагинационный слайсинг не должен применяться:
        // внутренний dataSource содержит все 50 элементов (видимый рендер ограничен
        // virtual-scroll окном, поэтому проверяем внутренние данные).
        expect((wrapper.vm as any).dataSource.length).toBe(50)
      })

      it("emits events for sort, filter, search, pagination when asyncData is true", async () => {
        vi.useFakeTimers()
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            asyncData: true,
            searchable: true,
            pagination: true,
            columns: [{ dataField: "name", sortable: true, filterable: true }]
          }
        })

        await nextTick()

        // Тестируем sort event
        await wrapper.find("[data-table-thead-col-sort]").trigger("click")
        vi.advanceTimersByTime(100)
        await nextTick()
        expect(wrapper.emitted("sort")).toBeTruthy()

        // Тестируем filter event
        const filterInput = wrapper.find("[data-table-thead-col-filter] input")
        await filterInput.setValue("test")
        vi.advanceTimersByTime(850)
        await nextTick()
        expect(wrapper.emitted("filter")).toBeTruthy()

        // Тестируем search event
        const searchInput = wrapper.find("[data-table-search] input")
        await searchInput.setValue("test")
        vi.advanceTimersByTime(850)
        await nextTick()
        expect(wrapper.emitted("search")).toBeTruthy()

        // Тестируем pagination events
        expect(wrapper.emitted("switch-page")).toBeTruthy()

        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })

    describe("Mode 2: asyncData = string (URL mode)", () => {
      it("loads data from URL on mount", async () => {
        const mockData = [
          { id: 1, title: "Test 1", body: "Body 1" },
          { id: 2, title: "Test 2", body: "Body 2" }
        ]

        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: "https://jsonplaceholder.typicode.com/posts",
            columns: [{ dataField: "id" }, { dataField: "title" }, { dataField: "body" }]
          }
        })

        await nextTick()
        await flushPromises()

        expect(global.fetch).toHaveBeenCalledWith("https://jsonplaceholder.typicode.com/posts", {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
          }
        })

        await nextTick()
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(2)
      })

      it("handles HTTP errors gracefully in URL mode", async () => {
        // Mock fetch to return error response (not ok) with empty array
        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => []
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: "https://invalid-url.com/data",
            columns: [{ dataField: "id" }]
          }
        })

        await nextTick()
        await flushPromises()

        // Проверяем, что данные пустые при ошибке
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(0)
      })

      it("handles network errors gracefully in URL mode", async () => {
        // Mock fetch to throw error (network failure)
        vi.mocked(global.fetch).mockRejectedValueOnce(new Error("Network error"))

        const wrapper = mount(Table, {
          props: {
            asyncData: "https://invalid-url.com/data",
            columns: [{ dataField: "id" }]
          }
        })

        await nextTick()
        await flushPromises()

        // Проверяем, что данные пустые при сетевой ошибке
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(0)
      })

      it("applies client-side filtering, sorting, search when asyncData is URL string", async () => {
        vi.useFakeTimers()
        const mockData = [
          { id: 1, name: "apple", type: "fruit" },
          { id: 2, name: "banana", type: "fruit" },
          { id: 3, name: "carrot", type: "vegetable" }
        ]

        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: "https://api.example.com/data",
            searchable: true,
            columns: [{ dataField: "name", sortable: true, filterable: true }, { dataField: "type" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        // Проверяем, что все данные загружены
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(3)

        // Проверяем поиск (должен работать на клиенте)
        const searchInput = wrapper.find("[data-table-search] input")
        await searchInput.setValue("apple")
        vi.advanceTimersByTime(850)
        await nextTick()

        // После поиска должна остаться одна строка
        expect(wrapper.findAll("[data-table-tbody-tr]").length).toBe(1)

        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })

    describe("Mode 3: asyncData = object (Config mode)", () => {
      it("loads data with custom headers", async () => {
        const mockData = [{ id: 1, name: "Test" }]

        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: {
              url: "https://api.example.com/data",
              headers: {
                Authorization: "Bearer token123",
                "Custom-Header": "custom-value"
              }
            },
            columns: [{ dataField: "id" }, { dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()

        expect(global.fetch).toHaveBeenCalledWith("https://api.example.com/data", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer token123",
            "Custom-Header": "custom-value"
          }
        })
      })

      it("loads data with query parameters", async () => {
        const mockData = [{ id: 1 }]

        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: {
              url: "https://api.example.com/data",
              query: {
                limit: 10,
                offset: 0,
                sort: "name"
              }
            },
            columns: [{ dataField: "id" }]
          }
        })

        await nextTick()
        await flushPromises()

        const fetchCall = (global.fetch as any).mock.calls[0]
        const url = fetchCall[0]
        expect(url).toContain("limit=10")
        expect(url).toContain("offset=0")
        expect(url).toContain("sort=name")
      })

      it("handles empty query parameters correctly", async () => {
        const mockData = [{ id: 1 }]

        vi.mocked(global.fetch).mockResolvedValueOnce({
          ok: true,
          json: async () => mockData
        } as Response)

        const wrapper = mount(Table, {
          props: {
            asyncData: {
              url: "https://api.example.com/data",
              query: {
                limit: 10,
                emptyParam: undefined,
                nullParam: null
              }
            },
            columns: [{ dataField: "id" }]
          }
        })

        await nextTick()
        await flushPromises()

        const fetchCall = (global.fetch as any).mock.calls[0]
        const url = fetchCall[0]
        expect(url).toContain("limit=10")
        expect(url).not.toContain("emptyParam")
        expect(url).not.toContain("nullParam")
      })
    })

    describe("Mode 4: asyncData = function (Function mode)", () => {
      it("calls asyncData function on mount", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "name" }, { dataField: "color" }]
          }
        })

        await nextTick()
        await flushPromises()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(1)
        expect(mockAsyncFunction).toHaveBeenCalledWith({
          filters: {},
          sort: {},
          search: "",
          pagination: {
            page: 1,
            size: 5
          }
        })
      })

      it("loads data from function and displays it", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: [
            { id: 1, name: "Test 1" },
            { id: 2, name: "Test 2" }
          ],
          total: 2
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "id" }, { dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(2)
      })

      it("calls asyncData function when filters change", async () => {
        vi.useFakeTimers()
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "name", filterable: true }, { dataField: "color" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        // Сбрасываем счетчик вызовов после монтирования
        mockAsyncFunction.mockClear()

        // Применяем фильтр
        const filterInput = wrapper.find("[data-table-thead-col-filter] input")
        await filterInput.setValue("orange")
        vi.advanceTimersByTime(850)
        await nextTick()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(1)
        const callArgs = mockAsyncFunction.mock.calls[0][0]
        expect(callArgs.filters.name).toBe("orange")

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("calls asyncData function when sort changes", async () => {
        vi.useFakeTimers()
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "name", sortable: true }, { dataField: "color" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        mockAsyncFunction.mockClear()

        // Вызываем сортировку
        await wrapper.find("[data-table-thead-col-sort]").trigger("click")
        vi.advanceTimersByTime(100)
        await nextTick()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(1)
        const callArgs = mockAsyncFunction.mock.calls[0][0]
        expect(callArgs.sort.name).toBe("asc")

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("calls asyncData function when search changes", async () => {
        vi.useFakeTimers()
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            searchable: true,
            columns: [{ dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        mockAsyncFunction.mockClear()

        // Выполняем поиск
        const searchInput = wrapper.find("[data-table-search] input")
        await searchInput.setValue("test")
        vi.advanceTimersByTime(850)
        await nextTick()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(1)
        const callArgs = mockAsyncFunction.mock.calls[0][0]
        expect(callArgs.search).toBe("test")

        vi.clearAllTimers()
        vi.useRealTimers()
      })

      it("calls asyncData function when pagination changes", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            pagination: { pageSize: 2 },
            columns: [{ dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        mockAsyncFunction.mockClear()

        // Меняем страницу через expose метод
        wrapper.vm.switchPage(2)
        await nextTick()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(1)
        const callArgs = mockAsyncFunction.mock.calls[0][0]
        expect(callArgs.pagination.page).toBe(2)
        expect(callArgs.pagination.size).toBe(2)
      })

      it("uses total from function result for pagination", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: [
            { id: 1, name: "Item 1" },
            { id: 2, name: "Item 2" }
          ],
          total: 100
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            pagination: { pageSize: 10 },
            columns: [{ dataField: "id" }, { dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        // Проверяем, что lengthData использует total из функции
        expect(wrapper.vm.lengthData).toBe(100)
      })

      it("handles function errors gracefully", async () => {
        const mockAsyncFunction = vi.fn().mockRejectedValue(new Error("API Error"))

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        // При ошибке данные должны быть пустыми
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(0)
      })

      it("reloads data when reloadData method is called", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            columns: [{ dataField: "name" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        const initialCallCount = mockAsyncFunction.mock.calls.length

        // Вызываем метод reloadData
        await wrapper.vm.reloadData()
        await nextTick()

        expect(mockAsyncFunction).toHaveBeenCalledTimes(initialCallCount + 1)
      })

      it("disables client-side pagination slicing when asyncData is function", async () => {
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: [
            { id: 1, name: "Item 1" },
            { id: 2, name: "Item 2" }
          ],
          total: 2
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            pagination: { pageSize: 10 },
            columns: [{ dataField: "id" }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        // В режиме функции данные уже приходят отфильтрованными, слайсинг не нужен
        const rows = wrapper.findAll("[data-table-tbody-tr]")
        expect(rows.length).toBe(2) // Все загруженные данные отображаются
      })

      it("disables client-side filtering, sorting, search when asyncData is function", async () => {
        vi.useFakeTimers()
        const mockAsyncFunction = vi.fn().mockResolvedValue({
          dataSource: baseData,
          total: 5
        })

        const wrapper = mount(Table, {
          props: {
            asyncData: mockAsyncFunction,
            searchable: true,
            columns: [{ dataField: "name", sortable: true, filterable: true }]
          }
        })

        await nextTick()
        await flushPromises()
        await nextTick()

        const initialRowsCount = wrapper.findAll("[data-table-tbody-tr]").length
        mockAsyncFunction.mockClear()

        // Применяем фильтр - должно вызвать функцию, но не фильтровать на клиенте
        const filterInput = wrapper.find("[data-table-thead-col-filter] input")
        await filterInput.setValue("orange")
        vi.advanceTimersByTime(850)
        await nextTick()

        // Функция должна быть вызвана
        expect(mockAsyncFunction).toHaveBeenCalled()

        // Но данные на клиенте не должны измениться до получения ответа
        // (в реальном сценарии функция вернет новые данные)

        vi.clearAllTimers()
        vi.useRealTimers()
      })
    })
  })
})

// =====================================================================================================================
// Issues 10 / 11 / 12 — оставшийся аудит Table (filter popovers / RTL / reduced-motion·print·forced-colors)
// =====================================================================================================================
describe("Table — remaining audit (Issues 10/11/12)", () => {
  beforeAll(() => {
    // @ts-ignore — этот describe — sibling основного, нужен свой IO-mock
    global.IntersectionObserver = class IntersectionObserver {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  })
  afterEach(() => vi.restoreAllMocks())

  // ===================================================================================================================
  // Issue 12 — prefers-reduced-motion / print / forced-colors
  // Движок `tailwind()` понимает media-варианты (unoStatic.ts → media: motion-safe/print/forced-colors),
  // канон FishtVue — анимировать только при motion-safe (как Button/Menu/Select), плюс print/forced-colors.
  // ===================================================================================================================
  describe("Issue 12 — reduced-motion / print / forced-colors", () => {
    const baseData = [
      { name: "orange", color: "orange" },
      { name: "banana", color: "yellow" }
    ]

    describe("generator поддерживает media-варианты", () => {
      it("motion-safe:transition-all → @media (prefers-reduced-motion: no-preference) + transition-property: all", () => {
        const css = tailwind("motion-safe:transition-all", { selector: ".x", darkSelector: "" }) ?? ""
        expect(css).toContain("prefers-reduced-motion: no-preference")
        expect(css).toContain("transition-property: all")
      })

      it("print:hidden → @media print + display: none", () => {
        const css = tailwind("print:hidden", { selector: ".x", darkSelector: "" }) ?? ""
        expect(css).toMatch(/@media\s+print/)
        expect(css).toContain("display: none")
      })

      it("forced-colors:outline → @media (forced-colors: active) + outline-style: solid", () => {
        const css = tailwind("forced-colors:outline", { selector: ".x", darkSelector: "" }) ?? ""
        expect(css).toContain("forced-colors: active")
        expect(css).toContain("outline-style: solid")
      })
    })

    describe("Table применяет варианты", () => {
      it("resize-handle несёт motion-safe:transition-opacity и print:hidden", () => {
        const wrapper = mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }, { dataField: "color" }],
            resizableColumns: true
          } as TableProps
        })
        const handle = wrapper.find("[data-table-thead-col-resized]")
        expect(handle.exists()).toBe(true)
        expect(handle.attributes("class")).toContain("motion-safe:transition-opacity")
        expect(handle.attributes("class")).toContain("print:hidden")
      })

      it("сгенерированный CSS Table содержит reduced-motion / print / forced-colors media", async () => {
        mount(Table, {
          props: {
            dataSource: baseData,
            columns: [{ dataField: "name" }],
            activeRow: true
          } as TableProps
        })
        await nextTick()
        const css = cssComponents.get("Table") ?? ""
        expect(css).toContain("prefers-reduced-motion")
        expect(css).toMatch(/@media\s*print/)
        expect(css).toContain("forced-colors")
      })
    })
  }) // /Issue 12 describe

  // ===================================================================================================================
  // Issue 11 — RTL (F31): resize-handle на логической стороне + dir-aware width-математика.
  // Движок понимает rtl:/ltr: (specialStates) и логические start/end/pe (unoRules). Resize-handle:
  // pe-2 (padding-inline-end, auto-flip) + rtl:-override для inset; width-math детектит dir через getComputedStyle.
  // ===================================================================================================================
  describe("Issue 11 — RTL", () => {
    const baseData = [
      { name: "orange", color: "orange" },
      { name: "banana", color: "yellow" }
    ]
    const rect = (left: number, right: number) =>
      ({ left, right, top: 0, bottom: 0, width: right - left, height: 0, x: left, y: 0, toJSON() {} }) as DOMRect

    it("resize-handle несёт dir-aware классы (rtl: override + логический pe-)", () => {
      const wrapper = mount(Table, {
        props: {
          dataSource: baseData,
          columns: [{ dataField: "name" }, { dataField: "color" }],
          resizableColumns: true
        } as TableProps
      })
      const handle = wrapper.find("[data-table-thead-col-resized]")
      expect(handle.exists()).toBe(true)
      const cls = handle.attributes("class") ?? ""
      expect(cls).toMatch(/rtl:/)
      expect(cls).toContain("pe-2")
    })

    it("resizeColumn считает ширину от правого края под dir=rtl", async () => {
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect(100, 300))
      const wrapper = mount(Table, {
        props: {
          dataSource: [{ name: "a" }],
          columns: [{ dataField: "name", width: 200, minWidth: 50, maxWidth: 250 }],
          resizableColumns: true
        } as TableProps
      })
      await wrapper.find("[data-table-thead-col-resized]").trigger("mousedown")
      // dir=rtl только на момент resize (после mount, чтобы не мешать рендеру)
      vi.spyOn(window, "getComputedStyle").mockReturnValue({ direction: "rtl" } as any)
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: 250 }))
      // RTL: ширина от правого края = rect.right(300) - pageX(250) = 50
      expect((wrapper.vm as any).widthsColumns["name"]).toBe(50)
    })

    it("resizeColumn считает ширину от левого края под dir=ltr (регресс)", async () => {
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect(100, 300))
      const wrapper = mount(Table, {
        props: {
          dataSource: [{ name: "a" }],
          columns: [{ dataField: "name", width: 200, minWidth: 50, maxWidth: 250 }],
          resizableColumns: true
        } as TableProps
      })
      await wrapper.find("[data-table-thead-col-resized]").trigger("mousedown")
      // без dir-атрибута getComputedStyle().direction === "" → LTR-ветка
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: 250 }))
      // LTR: ширина от левого края = pageX(250) - rect.left(100) = 150
      expect((wrapper.vm as any).widthsColumns["name"]).toBe(150)
    })

    it("group-label использует логические inset/padding (start-/ps-)", () => {
      const wrapper = mount(Table, {
        props: {
          dataSource: [
            { name: "a", g: "x" },
            { name: "b", g: "x" }
          ],
          columns: [{ dataField: "name" }],
          grouping: "g"
        } as unknown as TableProps
      })
      const groupText = wrapper.find("[data-table-tbody-colgroup] div")
      expect(groupText.exists()).toBe(true)
      expect(groupText.attributes("class") ?? "").toMatch(/start-/)
    })
  }) // /Issue 11 describe

  // ===================================================================================================================
  // Issue 10 — filter popovers через FixWindow (H39): filter Select/Calendar получают scrollableEl: tableBody
  // (паритет с cell-редакторами) — popover трекает скролл-контейнер. Per-column fixWindowProps override уважается.
  // ===================================================================================================================
  describe("Issue 10 — filter popovers via FixWindow", () => {
    it("filter Select получает fixWindowProps.scrollableEl (= tableBody)", async () => {
      const wrapper = mount(Table, {
        props: {
          dataSource: [{ cat: "a" }, { cat: "b" }],
          columns: [{ dataField: "cat", type: "select", filterable: true }]
        } as TableProps
      })
      await nextTick()
      const select = wrapper.findComponent(Select)
      expect(select.exists()).toBe(true)
      const pfw = select.props("fixWindowProps") as any
      expect(pfw).toBeTruthy()
      expect("scrollableEl" in pfw).toBe(true)
      expect(pfw.scrollableEl).toBeTruthy()
    })

    it("filter Calendar получает fixWindowProps.scrollableEl (= tableBody)", async () => {
      const wrapper = mount(Table, {
        props: {
          dataSource: [{ d: "2024-01-01" }, { d: "2024-02-02" }],
          columns: [{ dataField: "d", type: "date", filterable: true }]
        } as TableProps
      })
      await nextTick()
      const cal = wrapper.findComponent(Calendar)
      expect(cal.exists()).toBe(true)
      const pfw = cal.props("fixWindowProps") as any
      expect(pfw).toBeTruthy()
      expect("scrollableEl" in pfw).toBe(true)
      expect(pfw.scrollableEl).toBeTruthy()
    })

    it("per-column paramsFilter.fixWindowProps override выигрывает над дефолтом", async () => {
      const wrapper = mount(Table, {
        props: {
          dataSource: [{ cat: "a" }, { cat: "b" }],
          columns: [
            {
              dataField: "cat",
              type: "select",
              filterable: true,
              filterProps: { fixWindowProps: { position: "top" } }
            }
          ]
        } as unknown as TableProps
      })
      await nextTick()
      const pfw = wrapper.findComponent(Select).props("fixWindowProps") as any
      expect(pfw.position).toBe("top") // override победил
      expect(pfw.scrollableEl).toBeTruthy() // дефолт scrollableEl сохранён
    })
  }) // /Issue 10 describe
}) // /Table — remaining audit (Issues 10/11/12)

// =====================================================================================================================
// B10 (Wave 9, 2026-07-05) — structural neutrals → semantic `surface` token (family rename only, та же тональность).
// Table закрыла forced-colors-часть B10 2026-06-11 (Issue 12), но осознанно оставила hardcoded gray/stone/neutral —
// этот describe закрывает residual-часть (см. Documentation/issues/table.md, Documentation/issues/README.md Wave 9).
// =====================================================================================================================
describe("Table Component - B10 semantic surface tokens", () => {
  beforeAll(() => {
    // @ts-ignore — этот describe — sibling основного, нужен свой IO-mock
    global.IntersectionObserver = class IntersectionObserver {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  })
  afterEach(() => vi.restoreAllMocks())

  const legacyGrayFamily = /\b(?:bg|text|border|ring|divide)-(?:neutral|stone|zinc|slate|gray)-\d+/
  const fruits = [
    { name: "orange", color: "orange" },
    { name: "banana", color: "yellow" }
  ]

  it("classBaseTable (root) несёт activeRow/hoverRows на surface-family (не neutral)", async () => {
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }],
        classes: {
          rowActive: "bg-surface-100/90 dark:bg-surface-900/50",
          rowHover: "hover:bg-surface-100/90 dark:hover:bg-surface-900/50"
        }
      } as TableProps
    })
    const row = wrapper.findAll("[data-table-tbody-tr]")[0]
    await row.trigger("click")
    await nextTick()
    const cls = row.attributes("class") ?? ""
    expect(cls).toContain("bg-surface-100/90 dark:bg-surface-900/50")
    expect(cls).toContain("hover:bg-surface-100/90 dark:hover:bg-surface-900/50")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it.each([
    { mode: "filled", expected: "border-surface-200 dark:border-surface-800" },
    { mode: "outlined", expected: "border-surface-200 dark:border-surface-800" },
    { mode: "underlined", expected: "border-surface-200 dark:border-surface-800" }
  ])("defaultBorder in mode '$mode' uses surface-family (not neutral)", ({ mode, expected }) => {
    const wrapper = mount(Table, {
      props: { dataSource: fruits, columns: [{ dataField: "name" }], mode: mode as TableProps["mode"] } as TableProps
    })
    const body = wrapper.find("[data-table-body]")
    expect(body.attributes("class") ?? "").toContain(expected)
  })

  it.each(["filled", "outlined", "underlined"] as const)("modeStyle ternary — mode '%s'", (mode) => {
    // modeStyle сам по себе покрывается через classBodySlotHeader/classIsPagination/classTFoot/classSlotFooterBody —
    // здесь проверяем через classBodySlotHeader: это внешняя обёртка header-слота (сам
    // `[data-table-header]` — визуальная полоса внутри неё, маркер ключа `classes.header`).
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }],
        mode: mode as TableProps["mode"]
      } as TableProps,
      slots: { header: "<div>header</div>" }
    })
    const header = wrapper.find("[data-table-header]").element.parentElement
    expect(header).not.toBeNull()
    const cls = header?.getAttribute("class") ?? ""
    if (mode === "filled") {
      expect(cls).toContain("bg-surface-100 dark:bg-surface-900")
    } else if (mode === "outlined") {
      expect(cls).toContain("bg-white dark:bg-surface-950")
    } else if (mode === "underlined") {
      expect(cls).toContain("bg-surface-50 dark:bg-surface-950")
    }
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classIcon (search/no-data icons) uses surface-family text (not gray)", () => {
    const wrapper = mount(Table, {
      props: { dataSource: fruits, columns: [{ dataField: "name" }], searchable: true } as TableProps
    })
    const icon = wrapper.find("[data-table-search] svg")
    expect(icon.exists()).toBe(true)
    const cls = icon.attributes("class") ?? ""
    expect(cls).toContain("text-surface-400")
    expect(cls).toContain("dark:text-surface-600")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classSortIcon uses surface-family text (not gray)", async () => {
    const wrapper = mount(Table, {
      props: { dataSource: fruits, columns: [{ dataField: "name", sortable: true }] } as TableProps
    })
    const sortEl = wrapper.find("[data-table-thead-col-sort]")
    expect(sortEl.exists()).toBe(true)
    // sortColumns[dataField] стартует как undefined — иконка направления не рендерится,
    // пока не произойдёт клик (populates sortColumns через sorting()).
    await sortEl.trigger("click")
    const icon = sortEl.find("svg")
    expect(icon.exists()).toBe(true)
    const cls = icon.attributes("class") ?? ""
    expect(cls).toContain("text-surface-400")
    expect(cls).toContain("dark:text-surface-600")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classIconClearFilter migrates gray→surface but leaves red hover danger-intent UNTOUCHED", async () => {
    vi.useFakeTimers()
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: true,
        toolbar: true,
        filter: { clearAll: true, visible: true }
      } as TableProps
    })
    await wrapper.find("[data-table-thead-col-filter] input[data-input-control]").setValue("orange")
    vi.advanceTimersByTime(850)
    await nextTick()
    const btn = wrapper.find("[data-table-clear-filter]")
    expect(btn.exists()).toBe(true)
    const icon = btn.find("svg")
    const cls = icon.attributes("class") ?? ""
    // Мигрировано: gray → surface (та же тональность 400/600)
    expect(cls).toContain("text-surface-400")
    expect(cls).toContain("dark:text-surface-600")
    // НЕ мигрировано намеренно — semantic "danger" intent, вне scope B10
    expect(cls).toContain("group-hover:text-red-400")
    expect(cls).toContain("group-hover:dark:text-red-600")
    expect(cls).not.toMatch(legacyGrayFamily)
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  it("clear-filter button chrome (line ~1940) uses surface-family background (not stone)", async () => {
    vi.useFakeTimers()
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: true,
        toolbar: true,
        filter: { clearAll: true, visible: true }
      } as TableProps
    })
    await wrapper.find("[data-table-thead-col-filter] input[data-input-control]").setValue("orange")
    vi.advanceTimersByTime(850)
    await nextTick()
    const btn = wrapper.find("[data-table-clear-filter]")
    expect(btn.exists()).toBe(true)
    const cls = btn.attributes("class") ?? ""
    // Замена конкретно Table-owned "bg-stone-100 dark:bg-stone-900" на surface-family.
    // Не проверяем через legacyGrayFamily "чистоту" всего class-списка: <Button> (внешний
    // компонент, не входит в scope этой миграции) добавляет свои собственные text-neutral-*/
    // ring-neutral-* классы — они вне scope B10 для Table (Button ведёт свою собственную миграцию).
    expect(cls).toContain("bg-surface-100")
    expect(cls).toContain("dark:bg-surface-900")
    expect(cls).not.toContain("bg-stone-100")
    expect(cls).not.toContain("dark:bg-stone-900")
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  it("classNotFilter (header text, no-filter column) uses surface-family text (not gray)", () => {
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }]
      } as TableProps
    })
    const notFilter = wrapper.find("[data-table-thead-col-no-filter]")
    expect(notFilter.exists()).toBe(true)
    const cls = notFilter.attributes("class") ?? ""
    expect(cls).toContain("text-surface-400")
    expect(cls).toContain("dark:text-surface-500")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classResize (resize handle bar) uses surface-family background (not neutral)", () => {
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }, { dataField: "color" }],
        resizableColumns: true
      } as TableProps
    })
    const bar = wrapper.find("[data-table-thead-col-resized] div")
    expect(bar.exists()).toBe(true)
    const cls = bar.attributes("class") ?? ""
    expect(cls).toContain("bg-surface-300")
    expect(cls).toContain("dark:bg-surface-600")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classGroup (group header row) uses surface-family text (not gray)", () => {
    const wrapper = mount(Table, {
      props: {
        dataSource: [
          { name: "a", g: "x" },
          { name: "b", g: "x" }
        ],
        columns: [{ dataField: "name" }],
        grouping: "g"
      } as unknown as TableProps
    })
    const group = wrapper.find("[data-table-tbody-colgroup]")
    expect(group.exists()).toBe(true)
    const cls = group.attributes("class") ?? ""
    expect(cls).toContain("text-surface-800")
    expect(cls).toContain("dark:text-surface-300")
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it.each([
    {
      mode: "filled",
      expected: "odd:bg-surface-100 even:bg-surface-50 dark:odd:bg-surface-900 dark:even:bg-surface-950"
    },
    {
      mode: "outlined",
      expected: "odd:bg-white even:bg-surface-50 dark:odd:bg-surface-950 dark:even:bg-surface-900"
    },
    {
      mode: "underlined",
      expected: "odd:bg-surface-50 even:bg-surface-100 dark:odd:bg-surface-950 dark:even:bg-surface-900"
    }
  ])("classTr zebra-striping in mode '$mode' uses surface-family (not stone/neutral)", ({ mode, expected }) => {
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }],
        mode: mode as TableProps["mode"],
        stripedRows: true
      } as TableProps
    })
    const row = wrapper.findAll("[data-table-tbody-tr]")[0]
    const cls = row.attributes("class") ?? ""
    expect(cls).toContain(expected)
    expect(cls).not.toMatch(legacyGrayFamily)
  })

  it("classIsLoadingBody (loading overlay) uses surface-family background (not neutral), opacity suffixes kept", async () => {
    const wrapper = mount(Table, {
      props: {
        dataSource: fruits,
        columns: [{ dataField: "name" }]
      } as TableProps
    })
    ;(wrapper.vm as any).startLoading()
    await nextTick()
    const overlay = wrapper.find("[data-table-loading] > div")
    expect(overlay.exists()).toBe(true)
    const cls = overlay.attributes("class") ?? ""
    expect(cls).toContain("bg-surface-100/70")
    expect(cls).toContain("dark:bg-surface-800/50")
    expect(cls).not.toMatch(legacyGrayFamily)
  })
})

describe("Table Component - T1 public API surface + T3 darkModeSelector", () => {
  beforeAll(() => {
    // @ts-ignore — этот describe — sibling основного, нужен свой IO-mock
    global.IntersectionObserver = class IntersectionObserver {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  })

  const fruits = [
    { name: "orange", color: "orange" },
    { name: "banana", color: "yellow" }
  ]

  // `window.FishtVue` — глобальный singleton (config inject-first / window-fallback), а
  // documentElement переживает mount: чистим обоих, чтобы darkModeSelector не протёк ни в
  // соседние тесты, ни в соседние файлы (см. memory: window.FishtVue leak across Vitest files).
  const resetGlobals = () => {
    try {
      // @ts-ignore
      delete window.FishtVue
    } catch {
      // @ts-ignore
      window.FishtVue = undefined
    }
    document.documentElement.classList.remove("dark")
    document.documentElement.removeAttribute("data-theme")
  }
  beforeEach(resetGlobals)
  afterEach(() => {
    resetGlobals()
    vi.restoreAllMocks()
  })

  const appWithTheme = (optionsTheme: Record<string, unknown>) => ({
    install(app: any) {
      app.use(FishtVue, { optionsTheme })
    }
  })

  // Подменяем ТОЛЬКО "(prefers-color-scheme: dark)": Loading.vue читает
  // "(prefers-reduced-motion: reduce)" через тот же window.matchMedia, и его ответ портить нельзя.
  const stubColorSchemeMedia = (darkMatches: boolean) => {
    const darkQuery = "(prefers-color-scheme: dark)"
    const removeEventListener = vi.fn()
    const handlers: Array<(e: any) => void> = []
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          media: query,
          matches: query === darkQuery ? darkMatches : false,
          onchange: null,
          addEventListener: (_type: string, handler: (e: any) => void) => {
            if (query === darkQuery) handlers.push(handler)
          },
          removeEventListener,
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false
        }) as any
    )
    return { handlers, removeEventListener }
  }

  describe("T1 — componentTable / focus()", () => {
    it("exposes componentTable pointing at the root [data-table] element", () => {
      const wrapper = mount(Table, { props: { dataSource: fruits } as TableProps })
      expect(wrapper.vm.componentTable).toBe(wrapper.find("[data-table]").element)
    })

    it('root carries tabindex="-1" — фокус только программный, tab order не меняется', () => {
      const wrapper = mount(Table, { props: { dataSource: fruits } as TableProps })
      expect(wrapper.find("[data-table]").attributes("tabindex")).toBe("-1")
    })

    it("focus() moves document.activeElement onto the root container", () => {
      const wrapper = mount(Table, { props: { dataSource: fruits } as TableProps, attachTo: document.body })
      const root = wrapper.find("[data-table]").element as HTMLElement
      expect(document.activeElement).not.toBe(root)
      wrapper.vm.focus()
      expect(document.activeElement).toBe(root)
      wrapper.unmount()
    })

    it("focus() forwards FocusOptions to HTMLElement.focus", () => {
      const wrapper = mount(Table, { props: { dataSource: fruits } as TableProps, attachTo: document.body })
      const root = wrapper.find("[data-table]").element as HTMLElement
      const focusSpy = vi.spyOn(root, "focus")
      wrapper.vm.focus({ preventScroll: true })
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true })
      wrapper.unmount()
    })
  })

  describe("T3 — isDark follows optionsTheme.darkModeSelector", () => {
    it("derives dark from the configured selector present in the DOM, ignoring the OS preference", () => {
      document.documentElement.classList.add("dark")
      // OS говорит «light» — сконфигурированный селектор обязан победить.
      stubColorSchemeMedia(false)
      const wrapper = mount(Table, {
        global: { plugins: [appWithTheme({ darkModeSelector: ".dark" })] },
        props: { dataSource: fruits } as TableProps
      })
      expect(wrapper.vm.isDark).toBe(true)
    })

    it("stays light when the configured selector is absent, even if the OS prefers dark", () => {
      // Обратная сторона контракта: селектор задан → media-query больше не источник истины.
      stubColorSchemeMedia(true)
      const wrapper = mount(Table, {
        global: { plugins: [appWithTheme({ darkModeSelector: ".dark" })] },
        props: { dataSource: fruits } as TableProps
      })
      expect(wrapper.vm.isDark).toBe(false)
    })

    it("reacts to the selector being toggled at runtime (MutationObserver)", async () => {
      stubColorSchemeMedia(false)
      const wrapper = mount(Table, {
        global: { plugins: [appWithTheme({ darkModeSelector: "[data-theme='dark']" })] },
        props: { dataSource: fruits } as TableProps
      })
      expect(wrapper.vm.isDark).toBe(false)

      document.documentElement.setAttribute("data-theme", "dark")
      await flushPromises()
      expect(wrapper.vm.isDark).toBe(true)

      document.documentElement.removeAttribute("data-theme")
      await flushPromises()
      expect(wrapper.vm.isDark).toBe(false)
    })

    it("stops tracking the selector after unmount (observer disconnected)", async () => {
      stubColorSchemeMedia(false)
      const wrapper = mount(Table, {
        global: { plugins: [appWithTheme({ darkModeSelector: ".dark" })] },
        props: { dataSource: fruits } as TableProps
      })
      const vm = wrapper.vm
      expect(vm.isDark).toBe(false)

      wrapper.unmount()
      document.documentElement.classList.add("dark")
      await flushPromises()
      expect(vm.isDark).toBe(false)
    })

    it("falls back to prefers-color-scheme when no darkModeSelector is configured and unsubscribes on unmount", () => {
      const { handlers, removeEventListener } = stubColorSchemeMedia(true)
      const wrapper = mount(Table, { props: { dataSource: fruits } as TableProps })
      expect(wrapper.vm.isDark).toBe(true)
      expect(handlers.length).toBe(1)

      // Живой media-listener сохранён — реакция на смену OS-темы не потеряна.
      handlers[0]({ matches: false })
      expect(wrapper.vm.isDark).toBe(false)

      wrapper.unmount()
      expect(removeEventListener).toHaveBeenCalledWith("change", handlers[0])
    })

    it("Loading colour follows the darkModeSelector (theme.600 in dark, theme.500 in light)", async () => {
      // Единственный template-потребитель isDark — цвет спиннера в loading-оверлее.
      document.documentElement.classList.add("dark")
      stubColorSchemeMedia(false)
      const wrapper = mount(Table, {
        global: { plugins: [appWithTheme({ darkModeSelector: ".dark" })] },
        props: { dataSource: fruits } as TableProps
      })
      wrapper.vm.startLoading()
      await nextTick()
      expect(wrapper.find("[data-table-loading]").exists()).toBe(true)
      expect(wrapper.findComponent(Loading).props("color")).toBe("theme.600")

      document.documentElement.classList.remove("dark")
      await flushPromises()
      await nextTick()
      expect(wrapper.findComponent(Loading).props("color")).toBe("theme.500")
    })
  })
})

describe("Table Component - T2 aria-sort + доступный клавиатурный триггер сортировки", () => {
  beforeAll(() => {
    // @ts-ignore — этот describe — sibling основного, нужен свой IO-mock
    global.IntersectionObserver = class IntersectionObserver {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  })

  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  const fruits = [
    { name: "orange", color: "orange" },
    { name: "banana", color: "yellow" }
  ]

  const mountTable = (columns: Array<Record<string, unknown>>) =>
    mount(Table, { props: { dataSource: fruits, columns } as TableProps })

  // sorting() пишет в sortColumns внутри setTimeout — без прокрутки таймеров aria-sort не обновится.
  const settleSort = async () => {
    vi.advanceTimersByTime(850)
    await nextTick()
  }

  it('sortable <th> стартует с aria-sort="none", у несортируемой колонки атрибута нет вовсе', async () => {
    const wrapper = mountTable([
      { dataField: "name", sortable: true },
      { dataField: "color", sortable: false }
    ])
    await nextTick()

    const ths = wrapper.findAll("[data-table-thead-col]")
    expect(ths[0].attributes("aria-sort")).toBe("none")
    // Именно отсутствие атрибута: aria-sort="none" на несортируемой колонке объявил бы её sortable.
    expect(ths[1].element.hasAttribute("aria-sort")).toBe(false)
  })

  it("aria-sort проходит цикл none → ascending → descending → none по мере активации", async () => {
    vi.useFakeTimers()
    const wrapper = mountTable([
      { dataField: "name", sortable: true },
      { dataField: "color", sortable: true }
    ])
    await nextTick()
    const ariaSortOf = (index: number) => wrapper.findAll("[data-table-thead-col]")[index].attributes("aria-sort")
    const trigger = () => wrapper.findAll("[data-table-thead-col-sort]")[0]

    expect(ariaSortOf(0)).toBe("none")

    await trigger().trigger("click")
    await settleSort()
    expect(ariaSortOf(0)).toBe("ascending")

    await trigger().trigger("click")
    await settleSort()
    expect(ariaSortOf(0)).toBe("descending")

    await trigger().trigger("click")
    await settleSort()
    expect(ariaSortOf(0)).toBe("none")

    // Соседняя сортируемая колонка своё состояние не меняла.
    expect(ariaSortOf(1)).toBe("none")
  })

  it("aria-sort отражает defaultSort ещё до любого взаимодействия", async () => {
    const wrapper = mountTable([
      { dataField: "name", sortable: true, defaultSort: "asc" },
      { dataField: "color", sortable: true, defaultSort: "desc" }
    ])
    await nextTick()

    const ths = wrapper.findAll("[data-table-thead-col]")
    expect(ths[0].attributes("aria-sort")).toBe("ascending")
    expect(ths[1].attributes("aria-sort")).toBe("descending")
  })

  it('триггер сортировки — нативный <button type="button">, попадающий в tab order', async () => {
    const wrapper = mountTable([{ dataField: "name", sortable: true }])
    await nextTick()

    const trigger = wrapper.find("[data-table-thead-col-sort]")
    expect(trigger.element.tagName).toBe("BUTTON")
    expect(trigger.attributes("type")).toBe("button")
    // Нативная кнопка фокусируется сама: отрицательного tabindex быть не должно.
    expect(trigger.attributes("tabindex")).toBeUndefined()
    expect((trigger.element as HTMLButtonElement).tabIndex).toBe(0)
  })

  it("Enter запускает сортировку ровно на один шаг цикла (нет double-fire)", async () => {
    vi.useFakeTimers()
    const wrapper = mountTable([{ dataField: "name", sortable: true }])
    await nextTick()

    await wrapper.find("[data-table-thead-col-sort]").trigger("keydown.enter")
    await settleSort()
    // Двойной вызов sorting() увёл бы состояние сразу в "descending".
    expect(wrapper.find("[data-table-thead-col]").attributes("aria-sort")).toBe("ascending")
  })

  it("keydown Enter помечается defaultPrevented — именно это гасит синтетический click браузера", async () => {
    vi.useFakeTimers()
    const wrapper = mountTable([{ dataField: "name", sortable: true }])
    await nextTick()

    const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })
    const notPrevented = wrapper.find("[data-table-thead-col-sort]").element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(notPrevented).toBe(false)

    await settleSort()
    expect(wrapper.find("[data-table-thead-col]").attributes("aria-sort")).toBe("ascending")
  })

  it("Space запускает сортировку и preventDefault'ит событие (страница не скроллится)", async () => {
    vi.useFakeTimers()
    const wrapper = mountTable([{ dataField: "name", sortable: true }])
    await nextTick()

    const event = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true })
    const notPrevented = wrapper.find("[data-table-thead-col-sort]").element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(notPrevented).toBe(false)

    await settleSort()
    expect(wrapper.find("[data-table-thead-col]").attributes("aria-sort")).toBe("ascending")
  })

  it("клик по триггеру тоже сдвигает цикл ровно на один шаг", async () => {
    vi.useFakeTimers()
    const wrapper = mountTable([{ dataField: "name", sortable: true }])
    await nextTick()

    await wrapper.find("[data-table-thead-col-sort]").trigger("click")
    await settleSort()
    expect(wrapper.find("[data-table-thead-col]").attributes("aria-sort")).toBe("ascending")
  })

  it("accessible name триггера берётся из caption колонки", async () => {
    const wrapper = mountTable([
      { dataField: "name", sortable: true },
      { dataField: "color", sortable: true, caption: "Цвет" }
    ])
    await nextTick()

    const triggers = wrapper.findAll("[data-table-thead-col-sort]")
    // caption по умолчанию выводится из dataField при нормализации колонок — новый locale-key не нужен.
    expect(triggers[0].attributes("aria-label")).toBe("Name")
    expect(triggers[1].attributes("aria-label")).toBe("Цвет")
  })

  it("явно пустой caption откатывается на dataField — безымянных кнопок не остаётся", async () => {
    const wrapper = mountTable([{ dataField: "color", sortable: true, caption: "" }])
    await nextTick()

    expect(wrapper.find("[data-table-thead-col-sort]").attributes("aria-label")).toBe("color")
  })

  describe("unstyled — UA-хром нативного триггера", () => {
    // unstyled инициализируется через window.FishtVue fallback при install — чистим, чтобы
    // не утекало в соседние тесты/файлы (см. memory: window.FishtVue leak across Vitest files).
    afterEach(() => {
      try {
        // @ts-ignore
        delete window.FishtVue
      } catch {
        // @ts-ignore
        window.FishtVue = undefined
      }
    })

    it("в unstyled-режиме триггер сохраняет класс `fv` — preflight снимает нативный chrome кнопки", async () => {
      const wrapper = mount(Table, {
        global: { plugins: [[FishtVue, { unstyled: true }] as any] },
        props: { dataSource: fruits, columns: [{ dataField: "name", sortable: true }] } as TableProps
      })
      await nextTick()

      const trigger = wrapper.find("[data-table-thead-col-sort]")
      // Элемент остаётся нативной кнопкой — клавиатурная семантика T2 не откатывается.
      expect(trigger.element.tagName).toBe("BUTTON")
      const classes = trigger.classes()
      // `fv` — единственный крючок, по которому baseStyle гасит border/background/padding кнопки.
      expect(classes).toContain("fv")
      // При этом никакой темы: ни component-scope класса, ни utility-классов.
      expect(classes).not.toContain("fishtvue-table")
      expect(classes).toEqual(["fv"])
    })

    it("styled-режим не меняется: триггер по-прежнему получает полный набор классов темы", async () => {
      const wrapper = mountTable([{ dataField: "name", sortable: true }])
      await nextTick()

      const classes = wrapper.find("[data-table-thead-col-sort]").classes()
      expect(classes).toContain("fv")
      expect(classes).toContain("fishtvue-table")
      expect(classes).toContain("flex")
      expect(classes).toContain("items-center")
      expect(classes).toContain("cursor-pointer")
    })
  })
})
