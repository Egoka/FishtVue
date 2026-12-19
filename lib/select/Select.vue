<script setup lang="ts">
  import {
    Comment,
    Fragment,
    Text,
    // С alias SSR использует тот же runtime TransitionGroup, что и клиент.
    // Иначе SSR-компилятор оставляет маркеры v-if/v-for между строками списка.
    TransitionGroup as SelectListTransition,
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    toValue,
    useSlots,
    watch
  } from "vue"
  import { isClient } from "fishtvue/utils/domHandler"
  import { getActiveLocale } from "fishtvue/config"
  import { mergeClasses } from "fishtvue/utils/tailwindHandler"
  import { fieldsOmit } from "fishtvue/utils/objectHandler"
  import { useVirtualScroll } from "fishtvue/virtualscroller/useVirtualScroll"
  import type { BaseDataItem, SelectClassKey, SelectDataItem, SelectEmits, SelectProps } from "./Select"
  import type { FixWindowExpose } from "fishtvue/fixwindow"
  import type { InputLayoutExpose } from "fishtvue/inputlayout"
  import * as LD from "lodash-es"
  import InputLayout from "fishtvue/inputlayout/InputLayout.vue"
  import Input from "fishtvue/input/Input.vue"
  import Badge from "fishtvue/badge/Badge.vue"
  import Icons from "fishtvue/icons/Icons.vue"
  import FixWindow from "fishtvue/fixwindow/FixWindow.vue"
  import Component from "fishtvue/component"
  // ---BASE-COMPONENT----------------------
  const Select = new Component<"Select">()
  const options = Select.getOptions()
  // ---PROPS-EMITS-SLOTS-------------------
  // Каждый optional boolean — `undefined` (dev-patterns §2 F): иначе слой componentsOptions недостижим.
  const props = withDefaults(defineProps<SelectProps>(), {
    autoFocus: undefined,
    multiple: undefined,
    searchable: undefined,
    badgeCloseButton: undefined,
    invalid: undefined,
    required: undefined,
    loading: undefined,
    disabled: undefined,
    clearable: undefined
  })
  const emit = defineEmits<SelectEmits>()
  const slots = useSlots()
  const { cls, raw, pick } = Select.resolveClasses<SelectClassKey>(props)
  // ---COMPOUND API (Issue 3) -------------
  // Параллельный декларативный API `<Select><SelectItem>`/`<SelectGroup>` поверх schema-driven
  // `:options`. Механизм — VNode-walk `slots.default()` в computed (зеркало Form.vue): renderless-дети
  // не регистрируются в рантайме, родитель читает их VNode-дерево. Schema-driven `options` выигрывает.
  type CompoundMeta = { disabled: boolean; group: string | null }
  function compoundNormalize(raw: unknown): Array<any> {
    if (raw === null || raw === undefined) return []
    return Array.isArray(raw) ? raw : [raw]
  }
  function isVNodeNamed(vn: any, nameComponent: string): boolean {
    const t = vn?.type
    return !!t && (t?.name === nameComponent || t?.__name === nameComponent)
  }
  function compoundFlatten(nodes: Array<any>): Array<any> {
    const out: Array<any> = []
    for (const n of nodes) {
      if (n === null || n === undefined || typeof n !== "object") continue
      if (n.type === Comment || n.type === Text) continue
      if (n.type === Fragment) out.push(...compoundFlatten(compoundNormalize(n.children)))
      else out.push(n)
    }
    return out
  }
  function compoundChildren(vn: any): Array<any> {
    const def = vn?.children?.default
    return typeof def === "function" ? compoundNormalize(def()) : []
  }
  // Текст из default-slot опции — fallback-label, если нет prop `label`.
  function compoundOptionText(vn: any): string {
    const def = vn?.children?.default
    if (typeof def !== "function") return ""
    let text = ""
    for (const k of compoundNormalize(def())) {
      if (typeof k === "string") text += k
      else if (k && typeof k === "object") {
        if (k.type === Text) text += String(k.children ?? "")
        else if (typeof k.children === "string") text += k.children
      }
    }
    return text.trim()
  }
  const compoundParsed = computed<{
    items: Array<Record<string, any>>
    meta: Map<any, CompoundMeta>
    hasGroups: boolean
  }>(() => {
    const raw = typeof slots.default === "function" ? slots.default() : undefined
    const top = compoundFlatten(compoundNormalize(raw))
    const items: Array<Record<string, any>> = []
    const meta = new Map<any, CompoundMeta>()
    let hasGroups = false
    const pushOption = (vn: any, group: string | null) => {
      const p = (vn?.props ?? {}) as Record<string, any>
      if (!("value" in p)) return
      const value = p.value
      const label = p.label != null ? String(p.label) : compoundOptionText(vn) || String(value)
      items.push({ id: value, value: label })
      meta.set(value, { disabled: p.disabled === "" || p.disabled === true, group })
    }
    for (const vn of top) {
      if (isVNodeNamed(vn, "SelectItem")) pushOption(vn, null)
      else if (isVNodeNamed(vn, "SelectGroup")) {
        hasGroups = true
        const label = String(vn?.props?.title ?? "")
        for (const child of compoundFlatten(compoundChildren(vn)))
          if (isVNodeNamed(child, "SelectItem")) pushOption(child, label)
      }
    }
    return { items, meta, hasGroups }
  })
  // schema-driven `options` выигрывает (даже пустой массив = явный выбор); иначе — compound-опции.
  // `toValue` (а не `unref`) — единый канон для MaybeRef-props (dev-patterns §2, решение 3).
  const schemaActive = computed<boolean>(() => {
    const schema = toValue(props?.options)
    return schema !== undefined && schema !== null
  })
  const sourceData = computed<Array<BaseDataItem>>(() =>
    schemaActive.value
      ? ((toValue(props?.options) ?? []) as Array<BaseDataItem>)
      : (compoundParsed.value.items as Array<BaseDataItem>)
  )
  // ---REF-LINK----------------------------
  const layout = ref<InputLayoutExpose>()
  const selectListWindow = ref<FixWindowExpose>()
  const selectBody = ref<HTMLElement>()
  const selectList = ref<HTMLElement>()
  const selectSearch = ref<HTMLElement>()
  const selectItems = ref<HTMLElement>()
  // ---STATE-------------------------------
  const isFocus = ref<boolean>(false)
  const activeItem = ref<number>(0)
  // typeahead-буфер для first-char навигации по listbox (Wave 4.3)
  let typeaheadBuffer = ""
  let typeaheadTimer: ReturnType<typeof setTimeout> | undefined
  const query = ref<string>("")
  const isOpenList = ref<boolean>(false)
  const value = ref<SelectProps["modelValue"]>()
  watch(
    () => props.modelValue,
    () => {
      value.value = props.modelValue ?? ""
    },
    { immediate: true }
  )
  // ---PROPS-------------------------------
  const id = ref<SelectProps["id"] | undefined>((props?.id as SelectProps["id"]) ?? undefined)
  const visibleValue = ref<any[]>([])
  const valueKeys = computed<any[]>(() => {
    return keySelect.value ? visibleValue.value.map((item) => item[keySelect.value ?? ""]) : []
  })
  const keySelect = computed<NonNullable<SelectProps["keySelect"]>>(() => {
    const data = sourceData.value ?? []
    return data && data.length
      ? typeof data[0] === "object"
        ? props?.keySelect && Object.keys(data[0]).includes(props.keySelect)
          ? (props.keySelect as string | "id")
          : (Object.keys(data[0])[0] ?? "id")
        : "id"
      : "id"
  })
  const valueSelect = computed<SelectProps["valueSelect"] | null>(() => {
    const dataSelectValue = sourceData.value
    if (dataSelectValue && dataSelectValue.length) {
      if (typeof dataSelectValue[0] === "object") {
        if (props?.valueSelect && Object.keys(dataSelectValue[0]).includes(props.valueSelect)) {
          return props?.valueSelect as SelectProps["valueSelect"]
        } else {
          return Object.keys(dataSelectValue[0])[1]
        }
      } else {
        return "value"
      }
    } else {
      return null
    }
  })
  const dataSelect = computed<Array<BaseDataItem>>(() => {
    const dataSelectValue = sourceData.value as Array<SelectDataItem> | undefined
    return !!keySelect.value && !!valueSelect.value
      ? (dataSelectValue ?? []).map((item) => ({
          [keySelect.value ?? ""]: typeof item === "object" && keySelect.value ? item[keySelect.value ?? ""] : item,
          [valueSelect.value ?? ""]: typeof item === "object" && keySelect.value ? item[valueSelect.value ?? ""] : item
        }))
      : (dataSelectValue ?? [])
  })
  const autoFocus = computed<NonNullable<SelectProps["autoFocus"]>>(
    () => props?.autoFocus ?? options?.autoFocus ?? false
  )
  const mode = computed<NonNullable<SelectProps["mode"]>>(
    () => (props.mode as SelectProps["mode"]) ?? options?.mode ?? Select.componentsStyle() ?? "outlined"
  )
  const isDisabled = computed<NonNullable<SelectProps["disabled"]>>(() => props.disabled ?? false)
  const isLoading = computed<NonNullable<SelectProps["loading"]>>(() => props.loading ?? false)
  const isInvalid = computed<boolean>(() => (!isDisabled.value ? (props.invalid ?? false) : false))
  const isClearable = computed<boolean>(() => props?.clearable ?? options?.clearable ?? false)
  const messageInvalid = computed<SelectProps["messageInvalid"]>(() => props.messageInvalid)
  const isValue = computed<boolean>(() =>
    Boolean(
      isMultiple.value ? (value.value ? String(value.value).length : value.value) : (value.value ?? isOpenList.value)
    )
  )
  const isMultiple = computed<NonNullable<SelectProps["multiple"]>>(() => props?.multiple ?? options?.multiple ?? false)
  const maxVisible = computed<SelectProps["maxVisible"] | undefined>(() => {
    const result = props?.maxVisible ?? options?.maxVisible
    return result !== undefined && typeof +result === "number" ? +result : undefined
  })
  const badgeCloseButton = computed<boolean>(() => props?.badgeCloseButton ?? options?.badgeCloseButton ?? false)
  const emptyText = computed<NonNullable<SelectProps["emptyText"]>>(
    () =>
      (props?.emptyText as SelectProps["emptyText"]) ?? options?.emptyText ?? Select.t("noData") ?? "No data available"
  )
  // `searchable` — positive-булев с default `true` (dev-patterns §2 F).
  const isSearchable = computed<boolean>(() => props?.searchable ?? options?.searchable ?? true)
  // Aspect-ключ `mark` (заменяющая семантика): `""` в props отключает подсветку целиком — тогда и
  // `setStyle` не вызывается, иначе на `<mark>` остался бы один префикс `fv fishtvue-select`.
  const classMark = computed(() => {
    const value = pick("mark", "font-bold text-theme-700 dark:text-theme-300")
    return value?.length ? Select.setStyle(value) : ""
  })
  // ---ISSUE 10 — Intl.Collator (locale-aware, diacritic-insensitive substring search) ---
  const collator = computed(
    () => new Intl.Collator(getActiveLocale() ?? "en", { sensitivity: "base", usage: "search" })
  )
  function matchesQuery(itemValue: string, q: string): boolean {
    if (!q) return true
    const hay = String(itemValue)
    const needle = q
    if (needle.length > hay.length) return false
    const c = collator.value
    for (let i = 0; i <= hay.length - needle.length; i++) {
      if (c.compare(hay.slice(i, i + needle.length), needle) === 0) return true
    }
    return false
  }
  const dataList = computed<any[]>(() => {
    if (dataSelect.value?.length && valueSelect.value && isSearchable.value) {
      return LD.filter(dataSelect.value, (item) => {
        const raw = typeof item === "object" ? (item as SelectDataItem)[valueSelect.value as string] : item
        return matchesQuery(String(raw), query.value)
      }) as any[]
    }
    return (dataSelect.value ?? []) as any[]
  })
  // ---ISSUE 1 — safe substring highlight helper (replaces v-html marker assembly) ---
  type MarkerPart = { text: string; mark: boolean }
  function splitByQuery(text: string, q: string): MarkerPart[] {
    const hay = String(text ?? "")
    if (!q || !hay) return hay ? [{ text: hay, mark: false }] : []
    const needle = q
    if (needle.length > hay.length) return [{ text: hay, mark: false }]
    const c = collator.value
    const parts: MarkerPart[] = []
    let cursor = 0
    let i = 0
    while (i <= hay.length - needle.length) {
      if (c.compare(hay.slice(i, i + needle.length), needle) === 0) {
        if (i > cursor) parts.push({ text: hay.slice(cursor, i), mark: false })
        parts.push({ text: hay.slice(i, i + needle.length), mark: true })
        cursor = i + needle.length
        i = cursor
      } else {
        i += 1
      }
    }
    if (cursor < hay.length) parts.push({ text: hay.slice(cursor), mark: false })
    return parts
  }
  function markerParts(item: any): MarkerPart[] {
    const raw = typeof item === "object" && valueSelect.value ? item[valueSelect.value as string] : item
    return splitByQuery(String(raw ?? ""), query.value)
  }
  // ---ISSUE 3 — render-rows: вставляет non-selectable group-headers между опциями + несёт disabled-флаг.
  // `index` сохраняет позицию в `dataList` (Enter выбирает dataList[activeItem]); headers исключены из
  // selectable-списка (отдельный data-attr), keyboard-nav таргетит `[data-select-list-item]`.
  type RenderRow = { type: "group"; label: string } | { type: "option"; item: any; index: number; disabled: boolean }
  function isOptionSelected(item: any): boolean {
    const key = keySelect.value ?? ""
    return !!visibleValue.value?.some((i) => i[key] === item?.[key])
  }
  function isOptionDisabled(item: any): boolean {
    if (schemaActive.value) return false
    return !!compoundParsed.value.meta.get(item?.[keySelect.value ?? ""])?.disabled
  }
  const renderRows = computed<RenderRow[]>(() => {
    const rows: RenderRow[] = []
    const useMeta = !schemaActive.value
    const meta = compoundParsed.value.meta
    const showGroups = useMeta && compoundParsed.value.hasGroups
    let lastGroup: string | null | undefined = undefined
    dataList.value.forEach((item: any, index: number) => {
      const m = useMeta ? meta.get(item?.[keySelect.value ?? ""]) : undefined
      if (showGroups) {
        const g = m?.group ?? null
        if (g !== lastGroup) {
          if (g) rows.push({ type: "group", label: g })
          lastGroup = g
        }
      }
      rows.push({ type: "option", item, index, disabled: !!m?.disabled })
    })
    return rows
  })
  // ---ISSUE 7 — виртуализация списка опций -------------------------------------------------
  // Ядро — headless `useVirtualScroll` из примитива VirtualScroller (общий движок окна, без внешних
  // зависимостей). Подключено **безусловно, одной веткой кода**: при `count <= VIRTUAL_THRESHOLD`
  // composable отдаёт полный диапазон `{0, n}` с нулевыми spacer'ами, то есть разметка и поведение
  // короткого списка не отличаются от прежних ни на узел.
  //
  // Порог намеренно **внутренний**, prop'ом наружу не выводится: это деталь производительности,
  // а не контракт компонента (решение R19).
  //
  // Группы (`<SelectGroup>`) окно **не включают** (решение R20): заголовки групп имеют другую
  // высоту, а fixed-size модель ниже опирается на единый шаг строки. Сгруппированные списки на
  // тысячи позиций — вырожденный сценарий, ради него не стоит вводить variable-height путь.
  const VIRTUAL_THRESHOLD = 100
  // h-9 (36px) + mt-2 (8px) — фактический шаг строки в `classLiItem`. Вертикальные margin соседних
  // `li` схлопываются, поэтому каждая строка занимает ровно 44px, а spacer высотой `44 * start`
  // ставит первую отрисованную опцию точно туда же, где она была бы в полном списке.
  const VIRTUAL_ITEM_SIZE = 44
  const hasGroupRows = computed<boolean>(() => renderRows.value.some((row) => row.type === "group"))
  // Размеры скролл-контейнера. В SSR и jsdom остаются нулевыми → окно не включается, рендерится всё.
  const listViewportSize = ref<number>(0)
  const listScrollOffset = ref<number>(0)
  const listContentTop = ref<number>(0)
  const isVirtualEnabled = computed<boolean>(() => renderRows.value.length > VIRTUAL_THRESHOLD && !hasGroupRows.value)
  const isWindowed = computed<boolean>(() => isVirtualEnabled.value && listViewportSize.value > 0)
  const virtual = useVirtualScroll({
    count: () => renderRows.value.length,
    itemSize: VIRTUAL_ITEM_SIZE,
    estimatedItemSize: VIRTUAL_ITEM_SIZE,
    overscan: 6,
    viewportSize: () => listViewportSize.value,
    scrollOffset: () => listScrollOffset.value,
    enabled: () => isWindowed.value
  })
  const visibleRows = computed<RenderRow[]>(() =>
    isWindowed.value ? renderRows.value.slice(virtual.range.value.start, virtual.range.value.end) : renderRows.value
  )
  const virtualTopPad = computed<number>(() => (isWindowed.value ? virtual.topPad.value : 0))
  const virtualBottomPad = computed<number>(() => (isWindowed.value ? virtual.bottomPad.value : 0))
  const fixWindowProps = computed<NonNullable<SelectProps["fixWindowProps"]>>(() => ({
    position: "bottom-left",
    eventOpen: "click",
    eventClose: "hover",
    marginPx: 5,
    ...options?.fixWindowProps,
    ...props?.fixWindowProps
  }))
  const labelInput = computed(() => Select.t("find") ?? "Find...")
  Select.setStyle(
    `motion-safe:transition motion-safe:ease-in-out motion-safe:duration-300 opacity-100 translate-x-0 opacity-0 -translate-x-5`
  )
  // Триггер `[data-select-control]` — ключ `control`; дропдаун `[data-select-list]` — ключ `list`.
  const classControl = computed(() =>
    cls(
      "control",
      "w-46 min-h-[36px] max-h-16 focus:outline-0 focus:ring-0",
      "print:bg-white print:text-black print:shadow-none",
      "flex overflow-auto cursor-pointer"
    )
  )
  const classList = computed(() =>
    cls(
      "list",
      "min-w-[10rem] mt-1 max-h-60 motion-safe:transition-all",
      "text-base rounded-md ring-1 ring-black/5 shadow-xl focus:outline-none sm:text-sm",
      mode.value === "outlined" && "border border-surface-300 dark:border-surface-600 bg-white dark:bg-black",
      mode.value === "underlined" &&
        "rounded-none border-0 border-surface-300 dark:border-surface-700 border-b bg-surface-50 dark:bg-surface-950",
      mode.value === "filled" && "border-0 bg-surface-100 dark:bg-surface-900",
      "overflow-auto"
    )
  )
  const valueLayout = computed(() =>
    valueSelect.value ? visibleValue.value?.map((item) => item[valueSelect.value as string])?.join(", ") : null
  )
  const classSelectContent = ref(Select.setStyle("flex items-center flex-wrap"))
  const classSelectItem = ref(Select.setStyle("z-1"))
  const classDataListNoData = ref(Select.setStyle("h-9 px-4 text-sm text-surface-500"))
  const classNoData = ref(Select.setStyle("p-4 text-sm text-surface-500"))
  const classGradientSelectList = computed(() =>
    Select.setStyle([
      "w-full h-5 bg-gradient-to-t to-transparent pointer-events-none",
      mode.value === "outlined" ? "from-white dark:from-black via-white dark:via-black" : "",
      mode.value === "underlined" ? "from-surface-50 dark:from-surface-950 via-surface-50 dark:via-surface-950" : "",
      mode.value === "filled" ? "from-surface-100 dark:from-surface-900 via-surface-100 dark:via-surface-900" : "",
      "sticky z-20" // todo need to switch to absolute
    ])
  )
  const iconCheck = computed(() =>
    // ---ISSUE 9 (RTL): логические start-0 / ps-2 вместо физических left-0 / pl-2 (авто-флип при dir="rtl")
    Select.setStyle("flex absolute inset-y-0 start-0 items-center ps-2 text-theme-700 dark:text-theme-400")
  )
  const classGradientSelectListTop = computed(() =>
    Select.setStyle([classGradientSelectList.value, "bg-gradient-to-b top-0"])
  )
  const classGradientSelectListButton = computed(() =>
    Select.setStyle([classGradientSelectList.value, "bg-gradient-to-t top-[220px]"])
  )
  const classUl = computed(() => Select.setStyle("p-0"))
  const classLiItem = computed(() =>
    cls(
      "option",
      // ---ISSUE 9 (RTL): логические ps-8 / pe-4 вместо физических pl-8 / pr-4 (авто-флип при dir="rtl")
      "text-surface-900 dark:text-surface-100 items-center h-9 mt-2 mx-2 ps-8 pe-4 last:mb-5",
      "hover:bg-theme-200 hover:dark:bg-theme-900 hover:text-theme-700 dark:hover:text-theme-100",
      "focus-visible:bg-theme-200 focus-visible:dark:bg-theme-900 focus-visible:text-theme-700 dark:focus-visible:text-theme-100 focus-visible:ring-1 focus-visible:ring-theme-100 focus-visible:dark:ring-theme-800 focus-visible:outline-none",
      mode.value === "outlined" && "rounded-md",
      mode.value === "filled" && "rounded-md",
      "group/li relative cursor-default select-none flex motion-safe:transition-colors motion-safe:duration-500"
    )
  )
  const classItemSelectValue = computed(() =>
    Select.setStyle(
      // ---ISSUE 9 (RTL): rtl:text-right override (движок сохраняет text-left как LTR-default)
      "text-left rtl:text-right text-surface-600 dark:text-surface-300 group-hover/li:text-theme-700 dark:group-hover/li:text-theme-200"
    )
  )
  // ---ISSUE 3 — non-selectable group-header + disabled-опция ---
  const classGroupHeader = computed(() =>
    Select.setStyle("px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-surface-500 select-none")
  )
  const classOptionDisabled = computed(() => Select.setStyle("opacity-50 cursor-not-allowed"))
  // ---ISSUE 8 — aria-live announcement for filtered results count ---
  // Wave 3.5: локализация + плюрализация одним ключом через Component.t(key, { count }) —
  // CLDR-формы активной локали (см. select.resultsCount в locale messages).
  const ariaResultsLabel = computed<string>(() => {
    if (!isSearchable.value || !query.value) return ""
    const n = dataList.value?.length ?? 0
    return Select.t("select.resultsCount", { count: n })
  })
  // Hand-off карты классов в InputLayout (dev-patterns §2 C/D): семейные ключи складываются по ключу
  // `options → props`, aspect `animation` заменяется, `root` уходит отдельным `class`; focus-ring триггера
  // живёт в `base` и гейтится `!isInvalid`, чтобы красная рамка ошибки оставалась видимой.
  const FOCUS_RING = "border-theme-600 dark:border-theme-700 ring-2 ring-inset ring-theme-600 dark:ring-theme-700"
  const layoutClasses = computed(() => ({
    ...mergeClasses(
      { base: "cursor-pointer" },
      fieldsOmit(options?.classes ?? {}, ["root", "animation"]),
      fieldsOmit(props.classes ?? {}, ["root", "animation"]),
      { base: isFocus.value && !isInvalid.value ? FOCUS_RING : undefined }
    ),
    animation: props.classes?.animation ?? options?.classes?.animation
  }))
  const inputLayout = computed(() => ({
    id: props.id,
    hasValue: isValue.value,
    mode: mode.value,
    label: props.label,
    labelMode: props.labelMode,
    invalid: isInvalid.value,
    messageInvalid: messageInvalid.value,
    required: props.required,
    loading: isLoading.value,
    disabled: isDisabled.value,
    help: props.help,
    clearable: isClearable.value,
    width: props.width,
    height: props.height,
    class: raw("root"),
    classes: layoutClasses.value
  }))
  // ---EXPOSE------------------------------
  defineExpose({
    // ---STATE-------------------------
    layout,
    selectListWindow,
    selectBody,
    selectList,
    selectSearch,
    selectItems,
    activeItem,
    query,
    isOpenList,
    inputLayout,
    value,
    // ---PROPS-------------------------
    visibleValue,
    valueKeys,
    keySelect,
    valueSelect,
    dataSelect,
    autoFocus,
    mode,
    isDisabled,
    isLoading,
    isInvalid,
    isClearable,
    messageInvalid,
    isValue,
    isMultiple,
    maxVisible,
    emptyText,
    isSearchable,
    classMark,
    dataList,
    fixWindowProps,
    classControl,
    classList,
    // ---METHODS-----------------------
    focusSelect,
    openSelect,
    closeSelect,
    select
  })
  // ---MOUNT-UNMOUNT-----------------------
  // ---ISSUE 2 — ResizeObserver saved in closure-let so onBeforeUnmount can disconnect.
  // ---Bonus — drop duplicate Select.initStyle() — Component.__hooks() already registers it.
  let resizeObserver: ResizeObserver | undefined
  onMounted(() => {
    if (autoFocus.value) openSelect()
    if (isClient() && selectBody.value) {
      resizeObserver = new ResizeObserver(() => {
        if (isOpenList.value) selectListWindow.value?.updatePosition()
      })
      resizeObserver.observe(selectBody.value as HTMLElement)
    }
  })
  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
    resizeObserver = undefined
    detachListViewport()
    if (typeaheadTimer) clearTimeout(typeaheadTimer)
    if (isClient()) {
      document.removeEventListener("keydown", openSelectOnEnter)
      document.removeEventListener("keydown", keydownSelect)
    }
  })
  // ---WATCHERS----------------------------
  watch(isFocus, (value) => {
    if (!isClient()) return
    if (value) document.addEventListener("keydown", openSelectOnEnter)
    else document.removeEventListener("keydown", openSelectOnEnter)
  })
  watch(isOpenList, (value) => {
    if (!isClient()) return
    if (value) document.addEventListener("keydown", keydownSelect)
    else document.removeEventListener("keydown", keydownSelect)
    focusSelect(value)
    emit("active", value)
  })
  // ---ISSUE 7 — измерение скролл-контейнера списка. Контейнер существует только пока дропдаун открыт,
  // поэтому listener и ResizeObserver живут ровно на время открытия.
  watch(isOpenList, async (value) => {
    if (!isClient()) return
    if (!value) {
      detachListViewport()
      return
    }
    await nextTick()
    const el = selectList.value
    if (!el) return
    el.addEventListener("scroll", syncListScroll, { passive: true })
    if (typeof ResizeObserver !== "undefined") {
      listResizeObserver = new ResizeObserver(() => measureListViewport())
      listResizeObserver.observe(el)
    }
    measureListViewport()
  })
  // Смена набора строк (фильтр/новые данные) сбрасывает позицию окна к началу списка.
  watch(
    () => renderRows.value.length,
    () => {
      const el = selectList.value
      if (el && el.scrollTop > 0) el.scrollTop = 0
      listScrollOffset.value = 0
    }
  )
  watch(
    value,
    () => {
      if (dataSelect.value && value.value && keySelect.value) {
        if (isMultiple.value) {
          visibleValue.value =
            dataSelect.value?.filter((item) =>
              Array.isArray(value.value)
                ? value.value?.includes(typeof item === "object" ? item[keySelect.value ?? ""] : item)
                : (typeof item === "object" ? item[keySelect.value ?? ""] : item) === value.value
            ) ?? []
        } else {
          const result = dataSelect.value?.find((item) =>
            Array.isArray(value.value)
              ? value.value?.includes(typeof item === "object" ? item[keySelect.value ?? ""] : item)
              : (typeof item === "object" ? item[keySelect.value ?? ""] : item) === value.value
          )
          visibleValue.value = result ? [result] : []
        }
      } else visibleValue.value = []
    },
    { immediate: true }
  )
  // watch([layout.value?.beforeWidth, layout.value?.afterWidth], () => {
  //   console.log("[layout.value?.beforeWidth, layout.value?.afterWidth],")
  //   selectListWindow.value?.updatePosition()
  // })

  // ---METHODS-----------------------------
  // ---ISSUE 7 — измерение viewport'а списка (см. блок виртуализации выше).
  let listResizeObserver: ResizeObserver | undefined
  // Смещение `<ul>` внутри скролл-контейнера: сверху над ним лежит поле поиска. Читается только при
  // открытии и ресайзе — на каждый scroll-тик хватит одного `scrollTop`.
  function measureListViewport(): void {
    const el = selectList.value
    if (!el) return
    listViewportSize.value = el.clientHeight || 0
    const ul = (selectItems.value as any)?.$el as HTMLElement | undefined
    listContentTop.value = ul
      ? ul.getBoundingClientRect().top - el.getBoundingClientRect().top + (el.scrollTop || 0)
      : 0
    syncListScroll()
  }
  function syncListScroll(): void {
    const el = selectList.value
    if (!el) return
    listScrollOffset.value = Math.max(0, (el.scrollTop || 0) - listContentTop.value)
  }
  function detachListViewport(): void {
    listResizeObserver?.disconnect()
    listResizeObserver = undefined
    selectList.value?.removeEventListener("scroll", syncListScroll)
    listViewportSize.value = 0
    listScrollOffset.value = 0
    listContentTop.value = 0
  }
  // ---ISSUE 7 — roving focus на index-математике -------------------------------------------
  // Прежняя реализация сканировала DOM (`querySelectorAll` по всем `li`) и адресовала опции позицией
  // узла в NodeList. При включённом окне отрисован лишь срез, поэтому позиция узла перестаёт
  // совпадать с индексом опции. Вся навигация переведена на индекс в `dataList` — он одинаково
  // валиден в обоих режимах, а DOM трогается ровно один раз, точечным `querySelector` по
  // `data-index` (решение R17).
  function optionsCount(): number {
    return dataList.value?.length ?? 0
  }
  function optionElAt(index: number): HTMLElement | undefined {
    const ul = (selectItems.value as any)?.$el as HTMLElement | undefined
    return (ul?.querySelector(`[data-select-list-item][data-index="${index}"]`) as HTMLElement | null) ?? undefined
  }
  // Индекс опции, на которой сейчас фокус (`-1` — фокус вне списка). Читает `data-index` активного
  // элемента, а не ищет его перебором. Проверка `ul.contains` обязательна: `document.activeElement`
  // глобален, и без неё чужой открытый Select на той же странице подменил бы наш индекс.
  function focusedOptionIndex(): number {
    if (!isClient()) return -1
    const ul = (selectItems.value as any)?.$el as HTMLElement | undefined
    const el = (document.activeElement as HTMLElement | null)?.closest?.(
      "[data-select-list-item]"
    ) as HTMLElement | null
    if (!el || !ul?.contains(el)) return -1
    const i = Number(el.dataset.index)
    return Number.isFinite(i) ? i : -1
  }
  // При включённом окне целевая опция может быть ещё не отрисована — сначала подводим скролл к её
  // расчётному офсету, и только после патча DOM забираем фокус.
  function focusItemAt(index: number) {
    const count = optionsCount()
    if (!count) return
    const next = index < 0 ? 0 : index >= count ? count - 1 : index
    activeItem.value = next
    if (isWindowed.value) {
      const el = selectList.value
      if (el) {
        el.scrollTop = virtual.scrollOffsetForIndex(next, "auto") + listContentTop.value
        syncListScroll()
      }
      nextTick(() => optionElAt(next)?.focus())
      return
    }
    optionElAt(next)?.focus()
  }
  // Циклический шаг (ArrowDown/ArrowUp): с последней опции — на первую и обратно.
  function changeFocus(currentIndex: number, direction: 1 | -1) {
    const count = optionsCount()
    if (!count) return
    let newIndex = currentIndex + direction
    if (newIndex < 0) newIndex = count - 1
    else if (newIndex >= count) newIndex = 0
    focusItemAt(newIndex)
  }
  // first-char typeahead для listbox без поиска (`searchable: false`): матч по значению опции из `dataList` (а не по
  // textContent узла — при включённом окне нужного узла может не быть в DOM);
  // повтор одного символа в пределах 500 мс циклически перебирает совпадения (APG-паттерн).
  function optionText(item: any): string {
    const raw = typeof item === "object" && item && valueSelect.value ? item[valueSelect.value as string] : item
    return String(raw ?? "")
      .trim()
      .toLowerCase()
  }
  function typeaheadFocus(char: string) {
    const count = optionsCount()
    if (!count) return
    const wasEmpty = typeaheadBuffer === ""
    if (typeaheadTimer) clearTimeout(typeaheadTimer)
    typeaheadBuffer += char.toLowerCase()
    typeaheadTimer = setTimeout(() => (typeaheadBuffer = ""), 500)
    const allSame = [...typeaheadBuffer].every((c) => c === typeaheadBuffer[0])
    const needle = allSame ? typeaheadBuffer.charAt(0) : typeaheadBuffer
    // свежий буфер ищет с текущей позиции (включительно), повтор символа — со следующей
    const from = allSame && !wasEmpty ? activeItem.value + 1 : activeItem.value
    for (let i = 0; i < count; i++) {
      const idx = (((from + i) % count) + count) % count
      if (optionText(dataList.value[idx]).startsWith(needle)) {
        focusItemAt(idx)
        return
      }
    }
  }

  function keydownSelect(event: KeyboardEvent) {
    // ---ISSUE 2 (defensive) — bail out if component already unmounted ---
    if (!selectItems.value) return
    // когда фокус в поле поиска — Home/End и печать символов отдаём нативно (курсор/набор текста)
    const searchActive =
      isSearchable.value && !!(document.activeElement as HTMLElement | null)?.closest?.("[data-select-search]")
    if (event.key === "Tab") activeItem.value += 1
    else if (event.key === "Enter") select(dataList.value[activeItem.value])
    else if (["Escape", "Esc"].includes(event.key)) isOpenList.value = false
    else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      if (!optionsCount()) return
      const currentIndex = focusedOptionIndex()
      if (currentIndex !== -1) {
        event.preventDefault()
        changeFocus(currentIndex, event.key === "ArrowDown" ? 1 : -1)
      } else changeFocus(1, -1) // фокус вне списка → встаём на первую опцию
    } else if (["Home", "End"].includes(event.key)) {
      if (searchActive) return
      const count = optionsCount()
      if (!count) return
      event.preventDefault()
      focusItemAt(event.key === "Home" ? 0 : count - 1)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (searchActive) return
      // есть поиск (default) → печать фокусит поле и фильтрует (de-facto typeahead);
      // `searchable: false` (чистый listbox) → first-char typeahead по списку
      if (isSearchable.value) selectSearch.value?.focus()
      else {
        event.preventDefault()
        typeaheadFocus(event.key)
      }
    }
  }

  function openSelectOnEnter(event: KeyboardEvent) {
    if (event.key === "Enter") openSelect()
  }

  // ---------------------------------------
  function focusSelect(focus: boolean) {
    isFocus.value = focus
  }

  function openSelect() {
    if (isDisabled.value) return
    isOpenList.value = true
  }

  function closeSelect(event: MouseEvent | undefined): any {
    if (event && isOpenList.value && selectBody.value && selectList) {
      isOpenList.value =
        event.composedPath().includes(selectBody.value as HTMLElement) ||
        event.composedPath().includes(selectList.value as HTMLElement)
      if (isOpenList.value === false) emit("change:modelValue", value.value, visibleValue.value)
    }
  }

  // ---------------------------------------
  function select(selectValue: BaseDataItem | null): void {
    // ---ISSUE 3 — disabled compound-опция не выбирается ---
    if (selectValue && isOptionDisabled(selectValue)) return
    if (selectValue && keySelect.value) {
      activeItem.value = dataList.value.findIndex(
        (value) =>
          value[keySelect.value ?? ""] ===
          (typeof selectValue === "object" ? selectValue[keySelect.value ?? ""] : selectValue)
      )
      const index = visibleValue.value.findIndex(
        (value) =>
          value[keySelect.value ?? ""] ===
          (typeof selectValue === "object" ? selectValue[keySelect.value ?? ""] : selectValue)
      )
      if (index >= 0) visibleValue.value.splice(index, 1)
      else {
        if (!isMultiple.value) visibleValue.value = []
        visibleValue.value.push(selectValue)
      }
    } else visibleValue.value = []
    value.value = valueKeys.value.length ? (isMultiple.value ? valueKeys.value : valueKeys.value[0]) : null
    emit("update:invalid", false)
    emit("update:modelValue", value.value, visibleValue.value)
  }

  // ---LAZY GSAP (Wave 2.1)----------------------
  // gsap — optional peerDependency: грузим динамически при первой анимации и кэшируем. Без gsap
  // дропдаун открывается/закрывается мгновенно (анимация = progressive enhancement); bundle без
  // Select не тянет ~50KB gsap.
  let gsapModule: (typeof import("gsap"))["default"] | undefined
  let gsapTried = false
  async function loadGsap() {
    if (gsapTried) return gsapModule
    gsapTried = true
    try {
      gsapModule = (await import("gsap")).default
    } catch {
      gsapModule = undefined
    }
    return gsapModule
  }

  // ---------------------------------------
  // ---ISSUE 7 / R18 — в windowed-режиме анимация выключена целиком. Появление и исчезновение
  // строк там означает не изменение данных, а прокрутку окна: stagger по `data-index` на каждый
  // scroll-тик и выглядит неверно, и стоит кадров. Короткие списки — то есть подавляющее
  // большинство — анимацию сохраняют.
  function onBeforeEnter(el: any) {
    if (isWindowed.value) return
    el.style.opacity = 0
    el.style.height = 0
  }

  async function onEnter(el: any, done: any) {
    if (isWindowed.value) {
      done()
      return
    }
    const gsap = await loadGsap()
    if (!gsap) {
      // нет gsap → сразу финальные стили (иначе item остаётся opacity:0/height:0 от onBeforeEnter)
      el.style.opacity = 1
      el.style.height = "38px"
      done()
      return
    }
    gsap.to(el, {
      opacity: 1,
      height: "38px",
      delay: (Number(el.dataset.index) || 0) * (dataList.value?.length >= 80 ? 0 : 0.01),
      onComplete: done
    })
  }

  const delay = computed<number>((): number => {
    const d = dataSelect.value?.length
    if (!d) return 0
    if (d >= 0 && d < 10) return 0.15
    else if (d >= 10 && d < 30) return 0.05
    else if (d >= 30 && d < 80) return 0.01
    return 0
  })

  async function onLeave(el: any, done: any) {
    if (isWindowed.value) {
      done()
      return
    }
    const gsap = await loadGsap()
    if (!gsap) {
      el.style.opacity = 0
      el.style.height = 0
      done()
      return
    }
    gsap.to(el, { opacity: 0, height: 0, delay: (Number(el.dataset.index) || 0) * delay.value, onComplete: done })
  }
</script>

<template>
  <!-- Корень Select — корень InputLayout: `data-select` падает на него fallthrough-атрибутом -->
  <InputLayout data-select ref="layout" :value="valueLayout" v-bind="inputLayout" @clear="select(null)">
    <template #default="{ id: fieldId, labelledby }">
      <div
        data-select-control
        ref="selectBody"
        :id="fieldId"
        role="combobox"
        :aria-labelledby="labelledby"
        :aria-expanded="isOpenList"
        tabindex="0"
        :class="classControl"
        @focusin="focusSelect(true)"
        @focusout="focusSelect(false)"
        @click="openSelect">
        <div data-select-content :class="classSelectContent">
          <template v-if="isMultiple">
            <transition-group
              leave-active-class="motion-safe:transition motion-safe:ease-in-out motion-safe:duration-300"
              leave-from-class="opacity-100 translate-x-0"
              leave-to-class="opacity-0 -translate-x-5"
              enter-active-class="motion-safe:transition motion-safe:ease-in-out motion-safe:duration-300"
              enter-from-class="opacity-0 -translate-x-5"
              enter-to-class="opacity-100 translate-x-0">
              <div
                v-for="item in typeof maxVisible === 'number' ? visibleValue.slice(0, maxVisible) : visibleValue"
                :key="item[keySelect]"
                data-select-item
                :class="classSelectItem">
                <slot
                  name="values"
                  :selected="item"
                  :key="valueSelect ? valueSelect : keySelect"
                  :delete-select="select">
                  <Badge
                    variant="neutral"
                    :close-button="badgeCloseButton"
                    :classes="{ content: 'fill-theme-500' }"
                    @close="select(item)"
                    class="mx-1 text-xs bg-theme-50 text-theme-700 ring-theme-600/20 dark:bg-theme-950 dark:text-theme-300 dark:ring-theme-400/20 motion-safe:transition-colors motion-safe:duration-500">
                    {{ valueSelect ? item[valueSelect] : item[keySelect] }}
                  </Badge>
                </slot>
              </div>
              <div v-if="typeof maxVisible === 'number' && visibleValue.length > maxVisible" :class="classSelectItem">
                <slot name="values" :selected="visibleValue.length" :delete-select="select">
                  <Badge
                    variant="neutral"
                    :close-button="badgeCloseButton"
                    class="m-1 ps-2 text-xs bg-theme-50 text-theme-700 ring-theme-600/20 dark:bg-theme-950 dark:text-theme-300 dark:ring-theme-400/20 motion-safe:transition-colors motion-safe:duration-500"
                    :classes="{ content: 'fill-theme-500 flex items-center' }"
                    @close="select(null)">
                    <Icons type="Funnel" class="h-3 w-3 me-1 text-theme-400 dark:text-theme-600" />
                    {{ visibleValue.length }}
                  </Badge>
                </slot>
              </div>
            </transition-group>
          </template>
          <template v-else>
            <div v-for="(item, key) in visibleValue" :key="`${item[keySelect]}-${key}`" :class="classSelectItem">
              <slot name="values" :selected="item" :key="valueSelect ? valueSelect : keySelect">
                <div>{{ valueSelect ? item[valueSelect] : item[keySelect] }}</div>
              </slot>
            </div>
          </template>
        </div>
      </div>
    </template>
    <template #body>
      <FixWindow
        ref="selectListWindow"
        v-bind="fixWindowProps"
        :model-value="isOpenList"
        :class="['z-50', layout?.beforeWidth != null ? `ms-[${layout.beforeWidth}px]` : '']"
        @close="closeSelect">
        <div
          data-select-list
          ref="selectList"
          :class="classList"
          :style="`width: ${(selectBody as HTMLElement)?.clientWidth ?? 0}px`">
          <div :class="Select.setStyle('sticky z-20 w-full h-0 top-0')">
            <div :class="classGradientSelectListTop" />
          </div>
          <div :class="Select.setStyle('sticky z-20 w-full h-0 top-[220px]')">
            <div :class="classGradientSelectListButton" />
          </div>
          <Input
            v-if="isSearchable"
            ref="selectSearch"
            data-select-search
            v-model="query"
            :label="labelInput"
            :mode="mode"
            label-mode="vanishing"
            clearable
            :class="[
              `m-2 mb-5 rounded-md`,
              mode === 'outlined' ? 'ring-surface-200 dark:ring-black' : '',
              mode === 'underlined' ? 'ring-surface-200 dark:ring-surface-950' : '',
              mode === 'filled' ? 'ring-surface-100 dark:ring-surface-900' : '',
              'sticky top-2 z-20'
            ]"
            @focus="activeItem = -1">
            <template #before>
              <Icons type="MagnifyingGlass" class="h-5 w-5 text-surface-400 dark:text-surface-600" />
            </template>
          </Input>
          <SelectListTransition
            name="ul"
            tag="ul"
            role="listbox"
            :aria-multiselectable="isMultiple || undefined"
            :class="classUl"
            ref="selectItems"
            data-select-list-items
            @before-enter="onBeforeEnter"
            @enter="onEnter"
            @leave="onLeave">
            <template v-if="dataSelect?.length">
              <!-- ISSUE 7 — spacer'ы окна виртуализации. Оба нулевые (и потому не отрисованы),
                   пока список короче внутреннего порога: разметка совпадает с довиртуальной. -->
              <li
                v-if="virtualTopPad > 0"
                key="vs-pad-top"
                data-select-virtual-pad="top"
                aria-hidden="true"
                :style="{ height: `${virtualTopPad}px` }" />
              <template
                v-for="row in visibleRows"
                :key="row.type === 'group' ? `g:${row.label}` : `${row.item[keySelect]}`">
                <!-- ISSUE 3 — non-selectable group-header (compound <SelectGroup>) -->
                <li v-if="row.type === 'group'" data-select-group role="presentation" :class="classGroupHeader">
                  {{ row.label }}
                </li>
                <!-- ISSUE 7 — aria-setsize/aria-posinset обязательны при виртуализации: в DOM лежит
                     только окно, и без них скринридер объявил бы «12 элементов» вместо реальных 500. -->
                <li
                  v-else
                  data-select-list-item
                  role="option"
                  :aria-selected="isOptionSelected(row.item)"
                  :aria-setsize="dataList.length"
                  :aria-posinset="row.index + 1"
                  :tabindex="activeItem === row.index ? 0 : -1"
                  :data-index="row.index"
                  :aria-disabled="row.disabled ? 'true' : undefined"
                  :class="[classLiItem, row.disabled ? classOptionDisabled : '']"
                  @click="row.disabled ? null : select(row.item)">
                  <slot name="item" :item="row.item" :key="valueSelect" :isQuery="isSearchable && !!query">
                    <slot
                      name="marker"
                      :item="row.item"
                      :query="query"
                      :isQuery="isSearchable && !!query"
                      :valueKey="valueSelect ?? null">
                      <div :class="classItemSelectValue">
                        <template v-if="isSearchable && query">
                          <template v-for="(part, pi) in markerParts(row.item)" :key="pi">
                            <mark v-if="part.mark" :class="classMark">{{ part.text }}</mark>
                            <template v-else>{{ part.text }}</template>
                          </template>
                        </template>
                        <template v-else>{{ valueSelect ? row.item[valueSelect] : row.item }}</template>
                      </div>
                    </slot>
                  </slot>
                  <span v-if="isOptionSelected(row.item)" data-select-check :class="iconCheck">
                    <Icons type="Check" class="w-5 h-5" />
                  </span>
                </li>
              </template>
              <li
                v-if="virtualBottomPad > 0"
                key="vs-pad-bottom"
                data-select-virtual-pad="bottom"
                aria-hidden="true"
                :style="{ height: `${virtualBottomPad}px` }" />
              <slot v-if="!dataList?.length" name="empty" :emptyText="emptyText" :query="query" :hasData="true">
                <div :class="classDataListNoData">{{ emptyText }}</div>
              </slot>
            </template>
            <slot v-else name="empty" :emptyText="emptyText" :query="query" :hasData="false">
              <div :class="classNoData">{{ emptyText }}</div>
            </slot>
          </SelectListTransition>
          <div data-select-aria-live class="sr-only" aria-live="polite" aria-atomic="true">
            {{ ariaResultsLabel }}
          </div>
        </div>
      </FixWindow>
      <slot />
    </template>
    <template #before>
      <slot v-if="slots.before" name="before" />
    </template>
    <template #after>
      <slot v-if="slots.after" name="after" />
    </template>
  </InputLayout>
</template>
