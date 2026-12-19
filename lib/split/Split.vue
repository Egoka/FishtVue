<script setup lang="ts">
  import { computed, onMounted, onUnmounted, reactive, ref, toValue, useId, watch } from "vue"
  import { isClient } from "fishtvue/utils/domHandler"
  import type { StyleClass } from "fishtvue/types"
  import type { CursorType, Panel, SplitClassKey, SplitEmits, SplitProps } from "./Split"
  import Icons from "fishtvue/icons/Icons.vue"
  import Component from "fishtvue/component"

  // ---BASE-COMPONENT----------------------
  const Split = new Component<"Split">()
  const options = Split.getOptions()
  // SSR-safe уникальный префикс для id панелей (aria-controls на separator)
  const uid = useId()
  const panelDomId = (name: Panel["name"]) => `${uid}-split-${name}`

  // ---PROPS-EMITS-SLOTS-------------------
  const props = withDefaults(defineProps<SplitProps>(), {
    separatorFade: undefined
  })
  const emit = defineEmits<SplitEmits>()

  // ---REF-LINK----------------------------
  let splitObserver: ResizeObserver | undefined
  // teardown window-listeners активного drag (см. startResizePanel) — снимается на stop/unmount
  let stopGlobalDragListeners: (() => void) | null = null
  const resizableGroup = ref<HTMLElement>()
  const resizablePanels = ref<Record<string, HTMLElement>>({})

  // ---STATE-------------------------------
  const sizePanels = reactive<Record<Panel["name"], number>>({})
  const cursorPanels = reactive<Record<Panel["name"], CursorType>>({})
  const activeCursorPanel = ref<CursorType>("center")
  const previousContainerSize = ref<number>(0)

  // ---PROPS-------------------------------
  const units = computed<SplitProps["units"]>(() => props.units ?? "percentages")
  const panels = computed<Panel[]>(() => {
    const panelsValue = toValue(props.panels) ?? []
    return (
      panelsValue
        ?.filter((item) => !item?.hidden)
        ?.map((item) => {
          if (item?.size && (typeof item?.size as string) === "string" && +item?.size > 0) item.size = +item.size
          if (item?.minSize && (typeof item?.minSize as string) === "string" && +item?.minSize > 0)
            item.minSize = +item.minSize
          if (item?.maxSize && (typeof item?.maxSize as string) === "string" && +item?.maxSize > 0)
            item.maxSize = +item.maxSize
          if (item?.minSize && item?.maxSize && item?.minSize > item?.maxSize) item.maxSize = item?.minSize
          if (item?.minSize || item?.maxSize) {
            if (item?.size && item?.maxSize && item?.size > item?.maxSize) {
              item.size = item?.maxSize
            } else if (item?.size && item?.minSize && item?.size < item?.minSize) {
              item.size = item?.minSize
            } else if (item?.maxSize && item?.minSize && !item.size) {
              if (panelsValue?.filter((item) => !item?.hidden)?.length > 1)
                item.size = item?.minSize + (item?.maxSize - item?.minSize) / 2
              else item.size = item?.maxSize
            }
          }
          return item
        }) ?? []
    )
  })
  const orientation = computed<NonNullable<SplitProps["orientation"]>>(
    () => (props?.orientation as SplitProps["orientation"]) ?? "horizontal"
  )
  const separatorType = computed<NonNullable<SplitProps["separatorType"]>>(
    () => (props?.separatorType as SplitProps["separatorType"]) ?? options?.separatorType ?? "strip"
  )
  // Bare-positive инверсия снятого `separatorNotHoverOpacity`: default `true` = приглушать до hover
  const separatorFade = computed<boolean>(() => props?.separatorFade ?? options?.separatorFade ?? true)

  // ---STYLE-------------------------------
  const { cls, raw } = Split.resolveClasses<SplitClassKey>(props)

  // База разделителя — константа: сегменты потребителя добавляет `cls("separator", …)`,
  // поэтому здесь нет ни `setStyle`, ни чтения карты классов (был нереактивный `ref`).
  const separatorBase: StyleClass = [
    // B10: forced-colors:outline сохраняет разделитель видимым в Windows high-contrast (bg-* там сбрасывается)
    // Wave 9 residual: структурная divider-линия — hardcode gray-* → semantic-токен surface-* (тот же numeric tone)
    "relative flex w-px items-center justify-center bg-surface-200 dark:bg-surface-800 forced-colors:outline",
    "touch-none select-none",
    "after:absolute after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2 after:z-10",
    // ring-ring — несуществующий токен из shadcn-пресета; focus-идиома проекта — theme-токены (как Input/TextEditor)
    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-600 dark:focus-visible:ring-theme-700 focus-visible:ring-offset-1",
    "data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full data-[orientation=vertical]:after:left-0 data-[orientation=vertical]:after:h-3 data-[orientation=vertical]:after:w-full data-[orientation=vertical]:after:-translate-y-1/2 data-[orientation=vertical]:after:translate-x-0"
  ]

  const separatorIconBase = computed<StyleClass>(() => [
    "split z-10 inset-y-0 flex items-center justify-center",
    separatorFade.value ? "motion-safe:transition-opacity motion-safe:duration-500 opacity-0" : "",
    orientation.value === "vertical" ? "rotate-90" : ""
  ])

  // Приглушённый грип проявляется, пока тянут именно этот разделитель
  const isGripVisible = (panel: Panel) =>
    separatorFade.value && resizablePanel.value === panel.name && isClient() ? "opacity-100" : ""

  const classBase = computed<StyleClass>(() =>
    cls("root", "h-full w-full motion-safe:transition-all", "flex data-[orientation=vertical]:flex-col")
  )

  // overlay покрывает весь viewport во время drag — задаёт глобальный cursor без мутации document.body (Issue 1)
  const classDragOverlay = computed<StyleClass>(() =>
    cls("overlay", "fixed inset-0 z-[9999]", getStyleCursor(activeCursorPanel.value))
  )

  // `panel.class` — самый частный потребитель, поэтому идёт после `classes.panel`
  const classPanelBody = (panel: Panel) =>
    Split.setStyle(["overflow-hidden w-full relative"], { consumer: [raw("panel"), panel.class] })

  // pixels-панель без размера (SSR / до mount) заполняет остаток через flex-grow — одинаково на сервере
  // и в первом client render; после mount получает `flex: 0 1 {px}`
  const panelFlex = (panel: Panel) => {
    const size = sizePanels[panel.name]
    if (units.value === "pixels") return size === undefined ? "flex: 1 1 0px" : `flex: 0 1 ${size}px`
    return `flex: ${size ?? 0} 1 0px`
  }

  const classSeparator = ({ name }: Panel) =>
    cls("separator", separatorBase, isClient() && cursorPanels[name] ? getStyleCursor(cursorPanels[name]) : "", "group")

  const classSeparatorDisabled = computed<StyleClass>(() => cls("separator", separatorBase, "group"))

  const classSeparatorStrip = (panel: Panel) => cls("separatorIcon", separatorIconBase.value, isGripVisible(panel))

  // B10: грип-акцент через preset-aware токен theme-* (был hardcode bg-neutral-*)
  const classSeparatorStripStyle = computed<StyleClass>(() =>
    Split.setStyle("h-8 w-1.5 bg-theme-300 dark:bg-theme-700 rounded-full")
  )

  const classSeparatorIcon = (panel: Panel) =>
    cls(
      "separatorIcon",
      separatorIconBase.value,
      isGripVisible(panel),
      "h-4 w-3 rounded-sm bg-theme-300 dark:bg-theme-700"
    )

  const classSeparatorHexagonStyle = computed<StyleClass>(() =>
    Split.setStyle("h-2.5 w-2.5 bg-theme-300 dark:bg-theme-700")
  )

  // ---FOCUS-------------------------------
  // G34: программный фокус на первый resize handle (separator tabindex=0) — зеркало Button/Pagination focus()
  function focus() {
    if (!isClient() || !resizableGroup.value) return
    resizableGroup.value.querySelector<HTMLElement>("[data-split-separator]")?.focus()
  }

  // ---EXPOSE------------------------------
  defineExpose({
    // ---REF-LINK----------------------------
    resizableGroup,
    resizablePanels,
    // ---STATE-------------------------------
    sizePanels,
    cursorPanels,
    activeCursorPanel,
    // ---PROPS-------------------------
    units,
    panels,
    orientation,
    separatorType,
    separatorFade,
    classBase,
    // ---METHODS-----------------------------
    focus
  })
  // ---MOUNT-UNMOUNT-----------------------
  // initStyle() регистрируется автоматически в Component.__hooks() (dev-patterns §2) — не дублируем здесь
  // initial sizes считаем в setup одинаково на сервере и на клиенте — иначе первый client render при hydration
  // расходится с SSR-разметкой (hydration style mismatch). percentages зависят только от props; для pixels
  // ширины контейнера ещё нет — берутся только явные panel.size (см. updatePanels), реальные px — в onMounted
  updatePanels()
  onMounted(() => {
    if (!isClient()) return
    setCursorPanels(panels.value)
    restoreSizes()
    updatePanels()
    if (resizableGroup.value) {
      splitObserver = new ResizeObserver(() => updatePanels())
      splitObserver.observe(resizableGroup.value)
    }
  })

  onUnmounted(() => {
    // снять window-listeners drag, если компонент размонтировали во время active resize
    stopGlobalDragListeners?.()
    if (isClient() && splitObserver && resizableGroup.value) {
      splitObserver.unobserve(resizableGroup.value)
      splitObserver.disconnect()
    }
  })

  // ---WATCHERS----------------------------
  watch(
    () => toValue(props.panels),
    (array) => {
      const defaultSize = getDefaultSize(panels.value)
      Object.assign(
        sizePanels,
        Object.fromEntries(new Map(array.map((panel) => [panel.name, panel.size ?? defaultSize])))
      )
    },
    {
      deep: true
    }
  )

  // ---METHODS-----------------------------
  function updatePanels() {
    if (units.value === "pixels" && !resizableGroup.value) {
      // SSR / setup до mount: без контейнера getDefaultSize дал бы 0 или отрицательный размер. Панели без size
      // остаются без размера и делят остаток через flex-grow (см. panelFlex) — до onMounted
      panels.value.forEach((panel) => {
        if (sizePanels[panel.name] === undefined && panel.size != null) sizePanels[panel.name] = panel.size
      })
      return
    }
    if (units.value === "pixels" && resizableGroup.value) {
      // Get current container size
      const currentContainerSize =
        orientation.value === "horizontal" ? resizableGroup.value.offsetWidth : resizableGroup.value.offsetHeight

      // Calculate sum of current sizes of all panels (not hidden and not disabled)
      const totalCurrentSize = panels.value
        .filter((panel) => !panel.hidden && !panel.disabled)
        .reduce((sum, panel) => sum + (sizePanels[panel.name] ?? panel.size ?? 0), 0)

      // If previous size was saved and current total size is greater than 0
      if (
        previousContainerSize.value > 0 &&
        totalCurrentSize > 0 &&
        currentContainerSize !== previousContainerSize.value
      ) {
        const sizeDifference = currentContainerSize - previousContainerSize.value

        // Get list of panels that can be recalculated
        const resizablePanelsList = panels.value.filter((panel) => {
          if (panel.hidden || panel.disabled) return false

          const currentSize = sizePanels[panel.name] ?? panel.size ?? 0

          // On increase: exclude panels that reached maxSize
          if (sizeDifference > 0) {
            if (typeof panel.maxSize === "number" && panel.maxSize > 0) {
              if (currentSize >= panel.maxSize) return false
            }
          }
          // On decrease: exclude panels that reached minSize (already at minimum)
          else if (sizeDifference < 0) {
            if (typeof panel.minSize === "number" && panel.minSize > 0) {
              if (currentSize <= panel.minSize) return false
            }
          }

          return true
        })

        // Calculate sum of sizes of panels that can be recalculated
        const resizableTotalSize = resizablePanelsList.reduce(
          (sum, panel) => sum + (sizePanels[panel.name] ?? panel.size ?? 0),
          0
        )

        // If there are panels to recalculate and their sum is greater than 0
        if (resizablePanelsList.length > 0 && resizableTotalSize > 0) {
          // Recalculate sizes proportionally
          resizablePanelsList.forEach((panel) => {
            const currentSize = sizePanels[panel.name] ?? panel.size ?? 0
            const proportionalSize = (currentSize / resizableTotalSize) * sizeDifference
            let newSize = currentSize + proportionalSize

            // Apply minSize and maxSize constraints
            if (typeof panel.minSize === "number" && panel.minSize > 0) {
              newSize = Math.max(newSize, panel.minSize)
            }
            if (typeof panel.maxSize === "number" && panel.maxSize > 0) {
              newSize = Math.min(newSize, panel.maxSize)
            }

            sizePanels[panel.name] = newSize
          })

          // Check and adjust sum of sizes of all panels
          const newTotalSize = panels.value
            .filter((panel) => !panel.hidden && !panel.disabled)
            .reduce((sum, panel) => sum + (sizePanels[panel.name] ?? 0), 0)

          const sizeDiscrepancy = currentContainerSize - newTotalSize

          // If there is a discrepancy, distribute it among panels that can still be adjusted
          if (Math.abs(sizeDiscrepancy) > 0.1 && resizablePanelsList.length > 0) {
            const adjustablePanels = resizablePanelsList.filter((panel) => {
              const currentSize = sizePanels[panel.name] ?? 0
              if (sizeDiscrepancy > 0) {
                // On increase: exclude panels that reached maxSize
                if (typeof panel.maxSize === "number" && panel.maxSize > 0) {
                  return currentSize < panel.maxSize
                }
              } else {
                // On decrease: exclude panels that reached minSize
                if (typeof panel.minSize === "number" && panel.minSize > 0) {
                  return currentSize > panel.minSize
                }
              }
              return true
            })

            if (adjustablePanels.length > 0) {
              const adjustableTotalSize = adjustablePanels.reduce(
                (sum, panel) => sum + (sizePanels[panel.name] ?? 0),
                0
              )

              if (adjustableTotalSize > 0) {
                adjustablePanels.forEach((panel) => {
                  const currentSize = sizePanels[panel.name] ?? 0
                  const proportionalAdjustment = (currentSize / adjustableTotalSize) * sizeDiscrepancy
                  let adjustedSize = currentSize + proportionalAdjustment

                  // Apply minSize and maxSize constraints
                  if (typeof panel.minSize === "number" && panel.minSize > 0) {
                    adjustedSize = Math.max(adjustedSize, panel.minSize)
                  }
                  if (typeof panel.maxSize === "number" && panel.maxSize > 0) {
                    adjustedSize = Math.min(adjustedSize, panel.maxSize)
                  }

                  sizePanels[panel.name] = adjustedSize
                })
              }
            }
          }
        }

        // Update previous container size
        previousContainerSize.value = currentContainerSize
      } else {
        // First initialization or initialization for panels without sizes
        Object.assign(
          sizePanels,
          Object.fromEntries(
            new Map(
              panels.value.map((panel) => [
                panel.name,
                sizePanels[panel.name] ?? panel.size ?? getDefaultSize(panels.value)
              ])
            )
          )
        )
        // Save current container size
        previousContainerSize.value = currentContainerSize
      }
    } else {
      // For percentages - standard logic
      Object.assign(
        sizePanels,
        Object.fromEntries(
          new Map(
            panels.value.map((panel) => [
              panel.name,
              sizePanels[panel.name] ?? panel.size ?? getDefaultSize(panels.value)
            ])
          )
        )
      )
      // For percentages also save size for consistency
      if (resizableGroup.value) {
        previousContainerSize.value =
          orientation.value === "horizontal" ? resizableGroup.value.offsetWidth : resizableGroup.value.offsetHeight
      }
    }
  }
  function setItemRef(el: HTMLElement, namePanel: Panel["name"]) {
    if (isClient()) {
      resizablePanels.value[namePanel] = el
    }
  }

  function setCursorPanels(array: Panel[]) {
    Object.assign(
      cursorPanels,
      Object.fromEntries(new Map(array.map((panel) => [panel.name, cursorPanels[panel.name] ?? "center"])))
    )
  }

  function getDefaultSize(array: Panel[]) {
    const fullSizeSplit =
      units.value === "pixels"
        ? orientation.value === "horizontal"
          ? (resizableGroup.value?.offsetWidth ?? 0)
          : (resizableGroup.value?.offsetHeight ?? 0)
        : 100
    const totalDefinedSize = array.reduce((sum, panel) => sum + (panel?.size && panel?.size > 0 ? panel?.size : 0), 0)
    const countNotDefinedSize = array.reduce((sum, panel) => sum + (panel?.size && panel?.size > 0 ? 0 : 1), 0)
    return (fullSizeSplit - totalDefinedSize) / countNotDefinedSize
  }

  function getStyleCursor(cursor: CursorType) {
    switch (cursor) {
      case "center":
        return orientation.value === "horizontal"
          ? "cursor-col-resize"
          : orientation.value === "vertical"
            ? "cursor-row-resize"
            : ""
      case "right":
        return orientation.value === "horizontal"
          ? "cursor-e-resize"
          : orientation.value === "vertical"
            ? "cursor-s-resize"
            : ""
      case "left":
        return orientation.value === "horizontal"
          ? "cursor-w-resize"
          : orientation.value === "vertical"
            ? "cursor-n-resize"
            : ""
    }
  }

  // F31: для horizontal в RTL drag/keyboard считают пиксели от другого края — движок знает rtl:, но математику флипаем тут
  function isRtlHorizontal() {
    return (
      orientation.value === "horizontal" &&
      isClient() &&
      !!resizableGroup.value &&
      getComputedStyle(resizableGroup.value).direction === "rtl"
    )
  }

  // ---PERSISTENCE-------------------------
  const storageKey = () => `fv-split-${props.autoSaveName}`

  function persistSizes() {
    if (!isClient() || !props.autoSaveName) return
    try {
      localStorage.setItem(storageKey(), JSON.stringify(sizePanels))
    } catch {
      // localStorage может быть недоступен (quota / private mode) — persistence не критична
    }
  }

  function restoreSizes() {
    if (!isClient() || !props.autoSaveName) return
    try {
      const raw = localStorage.getItem(storageKey())
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (!parsed || typeof parsed !== "object") return
      panels.value.forEach((panel) => {
        const value = (parsed as Record<string, unknown>)[panel.name]
        if (typeof value !== "number" || !(value >= 0)) return
        let size = value
        if (typeof panel.maxSize === "number" && panel.maxSize > 0) size = Math.min(size, panel.maxSize)
        if (typeof panel.minSize === "number" && panel.minSize > 0) size = Math.max(size, panel.minSize)
        sizePanels[panel.name] = size
      })
    } catch {
      // повреждённые данные в localStorage игнорируем — остаются initial sizes
    }
  }

  // ---KEYBOARD-RESIZE---------------------
  function keyboardResize(namePanel: Panel["name"], delta: number) {
    const idx = panels.value.findIndex((p) => p.name === namePanel)
    const cur = panels.value[idx]
    const next = panels.value[idx + 1]
    if (!cur || !next || cur.disabled || next.disabled) return
    const curOld = sizePanels[cur.name] ?? 0
    const nextOld = sizePanels[next.name] ?? 0
    let d = delta
    // cur растёт на d
    if (d > 0 && typeof cur.maxSize === "number" && cur.maxSize > 0) d = Math.min(d, cur.maxSize - curOld)
    if (d < 0 && typeof cur.minSize === "number" && cur.minSize > 0) d = Math.max(d, cur.minSize - curOld)
    // next уменьшается на d
    if (d > 0 && typeof next.minSize === "number" && next.minSize > 0) d = Math.min(d, nextOld - next.minSize)
    if (d < 0 && typeof next.maxSize === "number" && next.maxSize > 0) d = Math.max(d, nextOld - next.maxSize)
    // ни одна панель не уходит ниже нуля
    if (d > 0) d = Math.min(d, nextOld)
    if (d < 0) d = Math.max(d, -curOld)
    if (d === 0) return
    const newSize = curOld + d
    sizePanels[cur.name] = newSize
    sizePanels[next.name] = nextOld - d
    emit("updated-panels", sizePanels)
    emit("updated-size-panel", newSize, cur.name)
    persistSizes()
  }

  function onSeparatorKeydown(event: KeyboardEvent, namePanel: Panel["name"]) {
    if (!isClient()) return
    const step = event.shiftKey ? 50 : 10
    const horizontal = orientation.value === "horizontal"
    const rtl = isRtlHorizontal()
    const nextKey = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown"
    const prevKey = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp"
    if (event.key === nextKey) {
      event.preventDefault()
      keyboardResize(namePanel, step)
    } else if (event.key === prevKey) {
      event.preventDefault()
      keyboardResize(namePanel, -step)
    } else if (event.key === "Home") {
      event.preventDefault()
      keyboardResize(namePanel, -1e9)
    } else if (event.key === "End") {
      event.preventDefault()
      keyboardResize(namePanel, 1e9)
    }
  }

  // ---RESIZE-PANELS-----------------------
  function resizePanel($event: MouseEvent, namePanel: Panel["name"]) {
    if (!isClient() || !resizableGroup.value || !resizablePanels.value[namePanel]) return
    //------------------
    const getNewSize = (panel: Panel, oldSize: number, addedSize: number): number => {
      if (
        (typeof panel.maxSize === "number" && panel.maxSize > 0) ||
        (typeof panel.minSize === "number" && panel.minSize > 0)
      ) {
        if (oldSize + addedSize > (panel.maxSize as number)) {
          return panel.maxSize as number
        } else if (oldSize + addedSize < (panel.minSize as number)) {
          return panel.minSize as number
        }
      }
      if (oldSize + addedSize > 0) {
        return oldSize + addedSize
      }
      return 0
    }
    const updateAddedDistance = (panel: Panel, addedSize: number, oldSize: number): number => {
      if (
        (typeof panel.maxSize === "number" && panel.maxSize > 0) ||
        (typeof panel.minSize === "number" && panel.minSize > 0)
      ) {
        if (oldSize + addedSize > (panel.maxSize as number)) {
          return oldSize + addedSize - (panel.maxSize as number)
        } else if (oldSize + addedSize < (panel.minSize as number)) {
          return oldSize + addedSize - (panel.minSize as number)
        }
      }
      if (-addedSize - oldSize > 0) {
        return -(-addedSize - oldSize)
      }
      return 0
    }
    const addedDistanceToSum = (panel: Panel, added: number): number =>
      added > 0
        ? (sizePanels[panel.name] ?? 0) - (panel?.minSize ?? 0)
        : ((sizePanels[panel.name] ?? 0) - (panel?.maxSize ?? 0)) * (panel?.maxSize ? -1 : 1)
    const setAddedDistance = (added: number, sum: number, oppositeSum: number, realSum: number): number =>
      added > 0
        ? added > sum
          ? sum > oppositeSum
            ? oppositeSum
            : sum
          : added > oppositeSum
            ? oppositeSum > 0
              ? oppositeSum
              : added
            : added
        : -added > sum
          ? sum > 0
            ? -sum
            : realSum === sum
              ? added
              : -sum
          : added
    //------------------
    const group = resizableGroup.value?.getBoundingClientRect()
    const panel = resizablePanels.value[namePanel]?.getBoundingClientRect()
    const indexNamePanel = panels.value.findIndex((item) => item.name === namePanel)
    if (indexNamePanel < 0 || !panels.value[indexNamePanel + 1]) return
    //------------------
    let addedDistance =
      orientation.value === "horizontal"
        ? isRtlHorizontal()
          ? panel.x - $event.clientX
          : $event.clientX - panel.x - panel.width
        : $event.clientY - panel.y - panel.height
    addedDistance = units.value === "percentages" ? addedDistance / ((group?.width ?? 0) / 100) : addedDistance
    //------------------
    let rightAddedDistance = addedDistance * -1
    let leftAddedDistance = addedDistance
    //------------------
    let sumLeftPanels = 0
    let lastLeftSize = 0
    for (let i = indexNamePanel; i >= 0; i--) {
      const current = panels.value[i]
      if (!current || current.disabled) break
      sumLeftPanels += addedDistanceToSum(current, rightAddedDistance)
      lastLeftSize = sizePanels[current.name] ?? 0
    }
    let sumRightPanels = 0
    let lastRightSize = 0
    for (let i = indexNamePanel + 1; i < panels.value.length; i++) {
      const current = panels.value[i]
      if (!current || current.disabled) break
      sumRightPanels += addedDistanceToSum(current, leftAddedDistance)
      lastRightSize = sizePanels[current.name] ?? 0
    }
    //------------------
    rightAddedDistance = setAddedDistance(rightAddedDistance, sumLeftPanels, sumRightPanels, lastLeftSize)
    leftAddedDistance = setAddedDistance(leftAddedDistance, sumRightPanels, sumLeftPanels, lastRightSize)
    //------------------
    if (rightAddedDistance === 0) {
      cursorPanels[namePanel] = addedDistance < 0 ? "right" : addedDistance > 0 ? "left" : "center"
    } else if (leftAddedDistance === 0) {
      cursorPanels[namePanel] = addedDistance > 0 ? "left" : addedDistance < 0 ? "right" : "center"
    } else {
      cursorPanels[namePanel] = "center"
    }
    activeCursorPanel.value = cursorPanels[namePanel]
    //------------------
    for (let i = indexNamePanel + 1; i < panels.value.length; i++) {
      const current = panels.value[i]
      if (!current || current.disabled || panels.value[i - 1]?.disabled) break
      const oldSize = sizePanels[current.name] ?? 0
      if (rightAddedDistance < 0 && oldSize === (current.minSize ?? 0)) continue
      sizePanels[current.name] = getNewSize(current, oldSize, rightAddedDistance)
      rightAddedDistance = updateAddedDistance(current, rightAddedDistance, oldSize)
      if (rightAddedDistance === 0) break
    }
    //------------------
    for (let i = indexNamePanel; i >= 0; i--) {
      const current = panels.value[i]
      if (!current || current.disabled || panels.value[i + 1]?.disabled) break
      const oldSize = sizePanels[current.name] ?? 0
      if (leftAddedDistance < 0 && oldSize === (current.minSize ?? 0)) continue
      sizePanels[current.name] = getNewSize(current, oldSize, leftAddedDistance)
      leftAddedDistance = updateAddedDistance(current, leftAddedDistance, oldSize)
      if (leftAddedDistance === 0) break
    }
  }

  // ---ON-RESIZE-PANELS--------------------
  const resizablePanel = ref<Panel["name"] | null>(null)
  const isStartResize = ref<boolean>(false)
  const isStartMove = ref<boolean>(false)

  function startResizePanel($event: PointerEvent, namePanel: Panel["name"]) {
    if (!isClient()) return
    resizablePanel.value = namePanel
    isStartResize.value = true
    // pointerId === 0 — валидный id (touch/pen), поэтому проверяем именно != null, а не truthy
    if ($event.target instanceof HTMLElement && $event.pointerId != null)
      ($event.target as HTMLElement).setPointerCapture($event.pointerId)
    // safety-net: завершить drag, даже если pointerup/pointercancel пришёл вне separator
    // (курсор ушёл за пределы компонента/viewport) — иначе overlay с cursor-*-resize залипает
    const onWindowEnd = (event: Event) => stopResizePanel(event as PointerEvent, namePanel)
    window.addEventListener("pointerup", onWindowEnd)
    window.addEventListener("pointercancel", onWindowEnd)
    stopGlobalDragListeners = () => {
      window.removeEventListener("pointerup", onWindowEnd)
      window.removeEventListener("pointercancel", onWindowEnd)
      stopGlobalDragListeners = null
    }
    emit("start-resize-panel", $event, namePanel)
  }

  function stopResizePanel($event: PointerEvent, namePanel?: Panel["name"]) {
    if (!isClient()) return
    // идемпотентность: при release внутри компонента separator @pointerup и window-safety-net
    // могут вызвать stop дважды — второй вызов не должен повторно эмитить/писать persistence
    if (!isStartResize.value) return
    stopGlobalDragListeners?.()
    if ($event.target instanceof HTMLElement && $event.pointerId != null)
      $event.target.releasePointerCapture($event.pointerId)
    isStartResize.value = false
    if (!isStartMove.value) resizablePanel.value = null
    persistSizes()
    emit("stop-resize-panel", $event, namePanel as Panel["name"])
  }

  function moveResizePanel($event: PointerEvent, namePanel: Panel["name"]) {
    if (!isClient()) return
    isStartMove.value = true
    if (!isStartResize.value) resizablePanel.value = namePanel
    emit("move-resize-panel", $event, namePanel)
    if (!isStartResize.value) return
    resizePanel($event, namePanel)
    emit("updated-panels", sizePanels)
    const size = sizePanels[namePanel]
    if (size !== undefined) emit("updated-size-panel", size, namePanel)
  }

  function outResizePanel($event: PointerEvent, namePanel: Panel["name"]) {
    if (!isClient()) return
    isStartMove.value = false
    if (!isStartResize.value) resizablePanel.value = null
    emit("out-resize-panel", $event, namePanel)
  }
</script>

<template>
  <div
    data-split
    ref="resizableGroup"
    :class="classBase"
    :data-orientation="orientation"
    :data-name="props.autoSaveName ?? null"
    :data-units="units ?? null">
    <template v-for="(panel, key) in panels" :key="key">
      <div
        data-split-item
        :id="panelDomId(panel.name)"
        :ref="(el) => setItemRef(el as HTMLElement, panel.name)"
        :class="classPanelBody(panel)"
        :data-name="panel.name"
        :data-size="sizePanels[panel.name]"
        :style="panelFlex(panel)">
        <slot :name="panel.name" :size="sizePanels[panel.name]" :panel="panel" />
      </div>
      <div
        v-if="!(panel.disabled || panels[key + 1]?.disabled) && key !== panels?.length - 1"
        data-split-separator
        role="separator"
        tabindex="0"
        :class="classSeparator(panel)"
        :data-orientation="orientation"
        :data-unit="units"
        :data-now="sizePanels[panel.name]"
        :data-max="panel.maxSize"
        :data-min="panel.minSize"
        :aria-orientation="orientation"
        :aria-controls="panelDomId(panel.name)"
        :aria-valuenow="Math.round(sizePanels[panel.name] ?? panel.size ?? 0)"
        :aria-valuemax="panel.maxSize"
        :aria-valuemin="panel.minSize"
        data-panel-resize-handle-enabled="true"
        @pointerdown="startResizePanel($event, panel.name)"
        @pointermove="moveResizePanel($event, panel.name)"
        @pointerup="stopResizePanel($event, panel.name)"
        @pointercancel="stopResizePanel($event, panel.name)"
        @pointerout="outResizePanel($event, panel.name)"
        @keydown="onSeparatorKeydown($event, panel.name)">
        <div
          v-if="separatorType === 'strip'"
          data-split-separator-icon
          data-split-separator-strip
          :class="classSeparatorStrip(panel)">
          <div :class="classSeparatorStripStyle"></div>
        </div>
        <div v-else data-split-separator-icon :class="classSeparatorIcon(panel)">
          <svg
            v-if="separatorType === 'hexagon'"
            width="15"
            height="15"
            viewBox="0 0 15 15"
            xmlns="http://www.w3.org/2000/svg"
            :class="classSeparatorHexagonStyle">
            <path
              d="M5.5 4.625C6.12132 4.625 6.625 4.12132 6.625 3.5C6.625 2.87868 6.12132 2.375 5.5 2.375C4.87868 2.375 4.375 2.87868 4.375 3.5C4.375 4.12132 4.87868 4.625 5.5 4.625ZM9.5 4.625C10.1213 4.625 10.625 4.12132 10.625 3.5C10.625 2.87868 10.1213 2.375 9.5 2.375C8.87868 2.375 8.375 2.87868 8.375 3.5C8.375 4.12132 8.87868 4.625 9.5 4.625ZM10.625 7.5C10.625 8.12132 10.1213 8.625 9.5 8.625C8.87868 8.625 8.375 8.12132 8.375 7.5C8.375 6.87868 8.87868 6.375 9.5 6.375C10.1213 6.375 10.625 6.87868 10.625 7.5ZM5.5 8.625C6.12132 8.625 6.625 8.12132 6.625 7.5C6.625 6.87868 6.12132 6.375 5.5 6.375C4.87868 6.375 4.375 6.87868 4.375 7.5C4.375 8.12132 4.87868 8.625 5.5 8.625ZM10.625 11.5C10.625 12.1213 10.1213 12.625 9.5 12.625C8.87868 12.625 8.375 12.1213 8.375 11.5C8.375 10.8787 8.87868 10.375 9.5 10.375C10.1213 10.375 10.625 10.8787 10.625 11.5ZM5.5 12.625C6.12132 12.625 6.625 12.1213 6.625 11.5C6.625 10.8787 6.12132 10.375 5.5 10.375C4.87868 10.375 4.375 10.8787 4.375 11.5C4.375 12.1213 4.87868 12.625 5.5 12.625Z"
              fill="currentColor"
              fill-rule="evenodd"
              clip-rule="evenodd" />
          </svg>
          <Icons
            v-else
            :type="separatorType"
            :class="['h-2.5 w-2.5 text-theme-500', orientation === 'vertical' ? 'rotate-90' : '']" />
        </div>
      </div>
      <div
        v-else-if="key !== panels?.length - 1"
        data-split-separator-disabled
        role="separator"
        aria-disabled="true"
        :aria-orientation="orientation"
        :class="classSeparatorDisabled" />
    </template>
    <div v-if="isStartResize" data-split-drag-overlay :class="classDragOverlay" />
  </div>
</template>
