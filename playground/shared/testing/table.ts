import type { TableAsyncDataParams, TableAsyncDataResult, TableColumn, TableProps, TableSummary } from "fishtvue/table"

export type Key = keyof TableProps
export type Row = Record<string, unknown>
export type Scenario = {
  id: string
  title: string
  description: string
  keys: Key[]
  initial: TableProps
  samples: Partial<TableProps>[]
  slots?: boolean
}

export const groups = {
  "Данные и колонки": ["dataSource", "columns", "caption"],
  "Таблица и обработка": [
    "mode",
    "toolbar",
    "editable",
    "sort",
    "filter",
    "grouping",
    "resizableColumns",
    "pagination",
    "searchable",
    "summary",
    "asyncData",
    "total"
  ],
  "Пустые и loading-состояния": [
    "visibleRows",
    "loadingRows",
    "emptyText",
    "emptyColumnsText",
    "loadingThreshold",
    "virtual"
  ],
  "Размеры и внешний вид": [
    "class",
    "classes",
    "width",
    "height",
    "stripedRows",
    "horizontalLines",
    "verticalLines",
    "filterLines",
    "cellHeight",
    "borderRadius",
    "defaultColumnWidth"
  ]
} satisfies Record<string, Key[]>

export const choices: Partial<Record<Key, string[]>> = {
  mode: ["filled", "outlined", "underlined"]
}

export const tableClasses: NonNullable<TableProps["classes"]> = {
  table: "min-w-full",
  th: "bg-emerald-50 dark:bg-emerald-950",
  td: "px-4 py-3",
  cell: "font-medium",
  mark: "rounded bg-amber-200 px-0.5 text-amber-950",
  border: "border-neutral-300 dark:border-neutral-700"
}

export const rows: Row[] = [
  {
    id: 101,
    name: "Northwind",
    team: "Design",
    region: "West",
    revenue: 42800,
    status: "Active",
    joined: "2025-02-11"
  },
  {
    id: 102,
    name: "Juniper",
    team: "Platform",
    region: "North",
    revenue: 31600,
    status: "Pending",
    joined: "2025-03-04"
  },
  { id: 103, name: "Bluebird", team: "Design", region: "East", revenue: 58700, status: "Active", joined: "2025-03-19" },
  {
    id: 104,
    name: "Monarch",
    team: "Research",
    region: "West",
    revenue: 22400,
    status: "Paused",
    joined: "2025-04-02"
  },
  { id: 105, name: "Cedar", team: "Platform", region: "South", revenue: 69200, status: "Active", joined: "2025-04-16" },
  {
    id: 106,
    name: "Ember",
    team: "Research",
    region: "North",
    revenue: 35700,
    status: "Pending",
    joined: "2025-05-01"
  },
  { id: 107, name: "Atlas", team: "Design", region: "South", revenue: 78300, status: "Active", joined: "2025-05-15" },
  { id: 108, name: "Cobalt", team: "Platform", region: "East", revenue: 19500, status: "Paused", joined: "2025-06-07" },
  { id: 109, name: "Willow", team: "Research", region: "West", revenue: 46100, status: "Active", joined: "2025-06-22" },
  { id: 110, name: "Lumen", team: "Design", region: "North", revenue: 53200, status: "Pending", joined: "2025-07-03" },
  {
    id: 111,
    name: "Harbor",
    team: "Platform",
    region: "South",
    revenue: 27900,
    status: "Active",
    joined: "2025-07-18"
  },
  { id: 112, name: "Orchid", team: "Research", region: "East", revenue: 64400, status: "Paused", joined: "2025-08-05" }
]

export const columns: TableColumn[] = [
  { dataField: "id", caption: "ID", type: "number", sortable: true, filterable: true, width: 80 },
  { dataField: "name", caption: "Клиент", type: "string", sortable: true, filterable: true, editable: true },
  { dataField: "team", caption: "Команда", type: "select", sortable: true, filterable: true },
  { dataField: "region", caption: "Регион", type: "select", sortable: true, filterable: true },
  { dataField: "revenue", caption: "Выручка", type: "number", sortable: true, filterable: true, editable: true },
  { dataField: "status", caption: "Статус", type: "select", sortable: true, filterable: true, cellTemplate: "status" },
  { dataField: "joined", caption: "Дата регистрации", type: "date", sortable: true, filterable: true }
]

const totals: TableSummary[] = [
  { dataField: "revenue", name: "revenue-total", type: "sum", dataType: "number", displayFormat: "Итого: {0}" },
  { dataField: "id", name: "row-count", type: "count", dataType: "number", displayFormat: "Записей: {0}" }
]

const base: TableProps = {
  dataSource: rows,
  columns,
  caption: "Клиенты по регионам и командам",
  toolbar: false,
  sort: false,
  filter: false,
  grouping: { visible: false },
  pagination: false,
  searchable: false,
  total: rows.length,
  virtual: false
}

const samples: Partial<TableProps>[] = [
  { dataSource: rows.slice(0, 6), total: 6 },
  { dataSource: rows, total: rows.length },
  { dataSource: [], total: 0 }
]

function example(
  id: string,
  title: string,
  description: string,
  keys: Key[],
  initial: TableProps,
  values = samples,
  slots = false
): Scenario {
  return { id, title, description, keys, initial, samples: values, slots }
}

function single(key: Key, description: string, value: unknown, values = samples): Scenario {
  return example(key, key, description, [key], { ...base, [key]: value } as TableProps, values)
}

export async function loadLocalTable(params: TableAsyncDataParams): Promise<TableAsyncDataResult> {
  await new Promise((resolve) => setTimeout(resolve, 120))
  let result = [...rows]
  if (params.search) {
    const query = params.search.toLowerCase()
    result = result.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(query)))
  }
  for (const [field, filter] of Object.entries(params.filters)) {
    if (filter === undefined || filter === null || filter === "") continue
    result = result.filter((row) =>
      String(row[field] ?? "")
        .toLowerCase()
        .includes(String(filter).toLowerCase())
    )
  }
  const [sortField, sortOrder] =
    Object.entries(params.sort).find(([, order]) => order === "asc" || order === "desc") ?? []
  if (sortField && sortOrder) {
    const direction = sortOrder === "asc" ? 1 : -1
    result.sort(
      (left, right) =>
        String(left[sortField] ?? "").localeCompare(String(right[sortField] ?? ""), undefined, { numeric: true }) *
        direction
    )
  }
  const total = result.length
  const start = (params.pagination.page - 1) * params.pagination.size
  return { dataSource: result.slice(start, start + params.pagination.size), total }
}

const singles: Scenario[] = [
  single("mode", "Сравните визуальные режимы таблицы и оформление её границ.", "underlined"),
  single("dataSource", "Меняйте набор строк. Сравните пустой, укороченный и полный набор.", rows),
  single("toolbar", "Покажите toolbar и включите в нём поиск.", { visible: true, searchable: true }),
  single("editable", "Включите редактирование и измените ячейку имени или выручки.", true),
  single("sort", "Включите сортировку и щёлкайте заголовки колонок. Следите за aria-sort и событием sort.", {
    visible: true,
    icon: "Arrow"
  }),
  single("filter", "Покажите фильтры колонок и очистку значений. События filter и clear-filter видны в результатах.", {
    visible: true,
    clearAll: true
  }),
  single("grouping", "Сгруппируйте строки по команде и сворачивайте группы.", { visible: true, groupField: "team" }),
  single("resizableColumns", "Перетаскивайте край заголовка и сравните ширину колонок.", true),
  single("pagination", "Переключайте страницы и размер страницы, наблюдайте switch-page и switch-page-size.", {
    visible: true,
    sizePage: 4,
    sizesSelector: [4, 8, 12],
    infoText: true
  }),
  single("searchable", "Включите поиск по всем полям. Совпадения в ячейках отмечаются mark-классом.", true),
  single("columns", "Сравните заданные колонки и auto-detect через boolean true.", columns),
  single("summary", "Сравните сумму выручки и количество строк в tfoot.", totals),
  single("visibleRows", "Ограничьте число отображаемых строк без пагинации.", 6),
  single("loadingRows", "Задайте количество skeleton-строк для loading-сценариев.", 3),
  single("emptyText", "Задайте текст пустого состояния для таблицы без строк.", "В этом наборе пока нет записей", [
    { dataSource: [], total: 0 }
  ]),
  single(
    "emptyColumnsText",
    "Задайте сообщение, если данные есть, но колонки отключены.",
    "Нет колонок для отображения",
    [{ columns: false }]
  ),
  single(
    "caption",
    "Измените скрытый caption и проверьте назначение таблицы в accessibility tree.",
    "Сводка клиентов по командам"
  ),
  single("virtual", "Сравните виртуализацию на фиксированной высоте строк.", {
    rowHeight: 40,
    overscan: 3,
    threshold: 4
  }),
  single("loadingThreshold", "Задайте количество строк, имитируемых во время загрузки.", 40),
  single("total", "Задайте общее число строк для пагинации на сервере.", 120),
  single(
    "asyncData",
    "Проверьте локальный asyncData function mode. Все запросы используют встроенный набор данных и не обращаются к сети.",
    loadLocalTable
  ),
  single("class", "Добавьте класс контейнеру data-table.", "rounded-xl ring-1 ring-emerald-500"),
  single("classes", "Настройте таблицу, заголовок, ячейки, подсветку и рамки через карту classes.", tableClasses),
  single("width", "Измените ширину контейнера в пикселях или через CSS-строку.", 920),
  single("height", "Ограничьте высоту таблицы и проверьте внутреннюю прокрутку.", 420),
  single("stripedRows", "Включите чередование фона строк.", true),
  single("horizontalLines", "Переключите горизонтальные линии между строками.", false),
  single("verticalLines", "Переключите вертикальные линии между колонками.", true),
  single("filterLines", "Настройте линии под строкой фильтров.", false),
  single("cellHeight", "Измените высоту ячеек в пикселях.", 52),
  single("borderRadius", "Настройте радиус рамки таблицы в пикселях.", 16),
  single(
    "defaultColumnWidth",
    "Задайте CSS-правило ширины по умолчанию для колонок.",
    "max-width: 500px;min-width:120px;width:auto"
  )
]

const combinations: Scenario[] = [
  example(
    "operations",
    "Поиск, фильтрация, сортировка и страницы",
    "Проверьте рабочий цикл клиентской таблицы. Фильтруйте отдельные колонки, сортируйте, ищите по всем полям и меняйте страницу.",
    ["toolbar", "sort", "filter", "searchable", "pagination", "columns"],
    {
      ...base,
      toolbar: { visible: true, searchable: true },
      sort: { visible: true, icon: "Arrow" },
      filter: { visible: true, clearAll: true },
      searchable: true,
      pagination: { visible: true, pageSize: 4, pageSizes: [4, 8, 12], infoText: true }
    }
  ),
  example(
    "group-summary",
    "Группировка и итоги",
    "Группируйте клиентов по команде и сравните сумму выручки и количество строк. Слот group показывает имя и размер группы.",
    ["grouping", "summary", "sort", "columns"],
    { ...base, grouping: { visible: true, groupField: "team" }, summary: totals, sort: { visible: true } },
    samples,
    true
  ),
  example(
    "editable-workflow",
    "Inline edit и события изменения",
    "Щёлкните имя или выручку, сохраните новое значение и наблюдайте before/after-edit-cell. События клика по строке и ячейке показываются отдельно.",
    ["editable", "columns", "pagination"],
    { ...base, editable: true, pagination: { visible: true, pageSize: 6, pageSizes: [6, 12] } }
  ),
  example(
    "async-local",
    "Локальная загрузка данных на странице",
    "Function mode получает search, filters, sort и pagination, ждёт короткую задержку и возвращает страницу плюс total. Данные не отправляются по сети.",
    ["asyncData", "total", "pagination", "toolbar", "sort", "filter", "searchable"],
    {
      ...base,
      asyncData: loadLocalTable,
      total: rows.length,
      pagination: { visible: true, pageSize: 4, pageSizes: [4, 8, 12] },
      toolbar: { visible: true, searchable: true },
      sort: { visible: true },
      filter: { visible: true },
      searchable: true
    }
  ),
  example(
    "slots",
    "Слоты таблицы и ячеек",
    "Проверьте caption, header, footer, group и dynamic slot status. Содержимое статуса форматируется во Vue slot.",
    ["caption", "columns", "grouping"],
    { ...base, grouping: { visible: true, groupField: "team" } },
    samples,
    true
  ),
  example(
    "empty-filter",
    "Поиск без результатов",
    "Введите запрос, которого нет в данных. Слот empty-filter заменяет сообщение, поиск и число результатов остаются доступны.",
    ["toolbar", "searchable", "emptyText", "columns"],
    {
      ...base,
      toolbar: { visible: true, searchable: true },
      searchable: true,
      emptyText: "Нет совпадений",
      caption: "Поиск по клиентам"
    },
    samples,
    true
  ),
  example(
    "empty-data",
    "Пустая таблица и доступная подпись",
    "Сравните текст empty с пользовательским slot и сохраните caption для screen reader.",
    ["dataSource", "emptyText", "caption", "columns"],
    { ...base, dataSource: [], total: 0, emptyText: "Пока нет клиентов", caption: "Список клиентов" },
    samples,
    true
  ),
  example(
    "virtual-large",
    "Виртуализация большого набора",
    "Сгенерируйте 180 строк и прокрутите таблицу. Проверьте aria-rowcount и aria-rowindex при фиксированной высоте строки.",
    ["dataSource", "columns", "virtual", "pagination"],
    {
      ...base,
      dataSource: Array.from({ length: 180 }, (_, index) => ({ ...rows[index % rows.length], id: 1000 + index })),
      virtual: { rowHeight: 40, overscan: 4, threshold: 20 },
      pagination: false
    }
  )
]

const custom = example(
  "custom",
  "Своя комбинация",
  "Меняйте все props, набор данных, колонки и summary. Следите за сортировкой, фильтрами, страницами и payload событий.",
  Object.values(groups).flat(),
  { ...base, caption: "Интерактивная таблица клиентов" },
  samples
)

export const chapters = [
  { title: "Отдельные props", items: singles },
  { title: "Комбинации и реальные задачи", items: combinations },
  { title: "Свободная проверка", items: [custom] }
]

export function parseTableData(raw: string): Row[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed) || parsed.some((row) => !row || typeof row !== "object" || Array.isArray(row)))
    throw new TypeError("Ожидается массив объектов строк.")
  return parsed as Row[]
}

const classKeys = new Set([
  "toolbar",
  "header",
  "footer",
  "body",
  "viewport",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "th",
  "td",
  "cell",
  "group",
  "groupText",
  "pagination",
  "mark",
  "rowActive",
  "rowHover",
  "animation",
  "border",
  "borderTable",
  "borderHeader",
  "borderFilter",
  "borderHead",
  "borderCell",
  "borderSummary",
  "borderPagination",
  "borderFooter"
])

export function parseTableClasses(raw: string): NonNullable<TableProps["classes"]> {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new TypeError("Ожидается объект classes.")
  for (const [key, value] of Object.entries(parsed)) {
    if (!classKeys.has(key)) throw new TypeError(`Неизвестный ключ classes: ${key}.`)
    if (typeof value !== "string") throw new TypeError(`Значение classes.${key} должно быть строкой.`)
  }
  return parsed as NonNullable<TableProps["classes"]>
}
