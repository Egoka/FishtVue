import type { DemoOption } from "~/components/demo/index.vue"
import { useNuxtApp } from "#app"
import type { InputLayoutProps } from "#fishtvue/inputlayout"
import type { InputProps } from "#fishtvue/input"
import type { SelectProps } from "#fishtvue/select"
import type { CalendarProps } from "#fishtvue/calendar"
import type { SwitchProps } from "#fishtvue/switch"
import type { TextareaProps } from "#fishtvue/textarea"
import type { ButtonProps } from "#fishtvue/button"
import type { BadgeProps } from "#fishtvue/badge"
import type { PaginationProps } from "#fishtvue/pagination"
import type { AccordionProps } from "#fishtvue/accordion"
import type { SeparatorProps } from "#fishtvue/separator"
import type { DialogProps } from "#fishtvue/dialog"
import type { FixWindowProps } from "#fishtvue/fixwindow"
import type { AlertProps } from "#fishtvue/alert"
import { colorsObj } from "~/components/demo/select/dataForExample"

export const dataSelectMode = ["filled", "outlined", "underlined"]
export const dataSelectLabelMode = ["offsetDynamic", "offsetStatic", "dynamic", "static", "vanishing", "none"]
export const layoutConfigOptions = <
  T extends
    | InputLayoutProps
    | InputProps
    | SelectProps
    | CalendarProps
    | SwitchProps
    | ButtonProps
    | BadgeProps
    | PaginationProps
    | AccordionProps
    | SeparatorProps
    | DialogProps
    | FixWindowProps
    | AlertProps
>(
  optionsValues: T,
  namesOptions?: Array<
    | keyof T
    | "modeSwitch"
    | "typeButton"
    | "roundedButton"
    | "modeButton"
    | "modeBadge"
    | "positionAlert"
    | "typeAlert"
    | "sizeAlert"
    | "sizeDialog"
    | "positionFixWindow"
  >
): DemoOption[] => {
  const { $i18n } = useNuxtApp()
  const { t, locale } = $i18n
  const resultOptions = [
    {
      nameComp: "mode",
      typeComp: "select",
      modelValue: (optionsValues as InputLayoutProps)["mode"],
      label: t("label.mode"),
      help: t("help.mode"),
      options: dataSelectMode
    },
    {
      nameComp: "label",
      typeComp: "input",
      modelValue: (optionsValues as InputLayoutProps)["label"],
      label: t("label.label"),
      help: t("help.label")
    },
    {
      nameComp: "labelMode",
      typeComp: "select",
      modelValue: (optionsValues as InputLayoutProps)["labelMode"],
      label: t("label.labelMode"),
      help: t("help.labelMode"),
      options: dataSelectLabelMode
    },
    {
      nameComp: "invalid",
      modelValue: (optionsValues as InputLayoutProps)["invalid"],
      label: t("label.isInvalid"),
      help: t("help.isInvalid"),
      typeComp: "switch"
    },
    {
      nameComp: "messageInvalid",
      modelValue: (optionsValues as InputLayoutProps)["messageInvalid"],
      label: t("label.messageInvalid"),
      help: t("help.messageInvalid"),
      typeComp: "textarea"
    },
    {
      nameComp: "required",
      typeComp: "switch",
      modelValue: (optionsValues as InputLayoutProps)["required"],
      label: t("label.required"),
      help: t("help.required")
    },
    {
      nameComp: "loading",
      modelValue: (optionsValues as InputLayoutProps)["loading"],
      label: t("label.loading"),
      help: t("help.loading"),
      typeComp: "switch"
    },
    {
      nameComp: "disabled",
      modelValue: (optionsValues as InputLayoutProps)["disabled"],
      label: t("label.disabled"),
      help: t("help.disabled"),
      typeComp: "switch"
    },
    {
      nameComp: "clearable",
      modelValue: (optionsValues as InputLayoutProps)["clearable"],
      label: t("label.clear"),
      help: t("help.clear"),
      typeComp: "switch"
    },
    {
      nameComp: "help",
      modelValue: (optionsValues as InputLayoutProps)["help"],
      label: t("label.help"),
      help: t("help.help"),
      typeComp: "textarea"
    },
    {
      nameComp: "width",
      modelValue: (optionsValues as InputLayoutProps)["width"],
      label: t("label.width"),
      help: t("help.width"),
      typeComp: "input"
    },
    {
      nameComp: "height",
      modelValue: (optionsValues as InputLayoutProps)["height"],
      label: t("label.height"),
      help: t("help.height"),
      typeComp: "input"
    },
    {
      nameComp: "class",
      modelValue: (optionsValues as InputLayoutProps)["class"],
      label: t("label.class"),
      help: t("help.class"),
      typeComp: "textarea"
    },
    //Input
    {
      nameComp: "type",
      modelValue: (optionsValues as InputProps)["type"],
      label: t("label.Type"),
      help: t("help.Type"),
      typeComp: "select",
      options: ["number", "text", "email", "password", "tel", "url", "search"]
    },
    {
      nameComp: "autoFocus",
      modelValue: (optionsValues as InputProps)["autoFocus"],
      label: t("label.autoFocus"),
      help: t("help.autoFocus"),
      typeComp: "switch"
    },
    {
      nameComp: "placeholder",
      modelValue: (optionsValues as InputProps)["placeholder"],
      label: t("label.placeholder"),
      help: t("help.placeholder"),
      typeComp: "input"
    },
    {
      nameComp: "autocomplete",
      modelValue: (optionsValues as InputProps)["autocomplete"],
      label: t("label.autocomplete"),
      help: t("help.autocomplete"),
      typeComp: "select",
      options: ["on", "off"]
    },
    {
      nameComp: "maskInput",
      modelValue: (optionsValues as InputProps)["maskInput"],
      label: t("label.maskInput"),
      help: t("help.maskInput"),
      typeComp: "select",
      options: ["phone", "number", "price"]
    },
    {
      nameComp: "lengthInteger",
      modelValue: (optionsValues as InputProps)["lengthInteger"],
      label: t("label.lengthInteger"),
      help: t("help.lengthInteger"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    {
      nameComp: "lengthDecimal",
      modelValue: (optionsValues as InputProps)["lengthDecimal"],
      label: t("label.lengthDecimal"),
      help: t("help.lengthDecimal"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    //Select
    {
      nameComp: "options",
      modelValue: (optionsValues as SelectProps)["options"],
      label: t("label.DataSelect"),
      help: t("help.DataSelect"),
      typeComp: "select",
      keySelect: "name",
      valueSelect: "name",
      multiple: true,
      maxVisible: 2,
      classes: { control: "w-full" },
      options: colorsObj[locale.value]
    },
    {
      nameComp: "keySelect",
      typeComp: "select",
      modelValue: (optionsValues as SelectProps)["keySelect"],
      label: t("label.keySelect"),
      help: t("help.keySelect"),
      options: Object.keys(colorsObj[locale.value][0])
    },
    {
      nameComp: "valueSelect",
      typeComp: "select",
      modelValue: (optionsValues as SelectProps)["valueSelect"],
      label: t("label.valueSelect"),
      help: t("help.valueSelect"),
      options: Object.keys(colorsObj[locale.value][0])
    },
    {
      nameComp: "multiple",
      modelValue: (optionsValues as SelectProps)["multiple"],
      label: t("label.multiple"),
      help: t("help.multiple"),
      typeComp: "switch"
    },
    {
      nameComp: "maxVisible",
      modelValue: (optionsValues as SelectProps)["maxVisible"],
      label: t("label.maxVisible"),
      help: t("help.maxVisible"),
      disabled: !(optionsValues as SelectProps)["multiple"],
      typeComp: "input",
      type: "number"
    },
    {
      nameComp: "badgeCloseButton",
      modelValue: (optionsValues as SelectProps)["badgeCloseButton"],
      label: t("label.closeButtonBadge"),
      help: t("help.closeButtonBadge"),
      typeComp: "switch"
    },
    {
      nameComp: "emptyText",
      modelValue: (optionsValues as SelectProps)["emptyText"],
      label: t("label.noData"),
      help: t("help.noData"),
      typeComp: "input"
    },
    {
      nameComp: "searchable",
      modelValue: (optionsValues as SelectProps)["searchable"],
      label: t("label.searchable"),
      help: t("help.searchable"),
      typeComp: "switch"
    },
    // paramsFixWindow
    // Calendar
    {
      nameComp: "closeOnSelect",
      modelValue: (optionsValues as CalendarProps)["closeOnSelect"],
      label: "closeOnSelect",
      typeComp: "switch"
    },
    {
      nameComp: "invalid",
      modelValue: (optionsValues as CalendarProps)["invalid"],
      label: t("label.isInvalid"),
      typeComp: "switch"
    },
    {
      nameComp: "clearable",
      modelValue: (optionsValues as CalendarProps)["clearable"],
      label: t("label.clear"),
      typeComp: "switch"
    },
    //Switch
    {
      nameComp: "switchingType",
      typeComp: "select",
      modelValue: (optionsValues as SwitchProps)["switchingType"],
      label: t("label.switchingType"),
      help: t("help.switchingType"),
      options: ["checkbox", "switch"]
    },
    {
      id: "modeSwitch",
      nameComp: "mode",
      typeComp: "select",
      modelValue: (optionsValues as SwitchProps)["mode"],
      label: t("label.modeSwitch"),
      help: t("help.modeSwitch"),
      options: ["none", "filled", "outlined", "underlined"]
    },
    {
      nameComp: "rounded",
      modelValue: (optionsValues as SwitchProps)["rounded"],
      label: t("label.rounded"),
      help: t("help.rounded"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    {
      nameComp: "iconActive",
      typeComp: "select",
      modelValue: (optionsValues as SwitchProps)["iconActive"],
      label: t("label.iconActive"),
      help: t("help.iconActive"),
      options: ["tabler:sun", "tabler:moon"]
    },
    {
      nameComp: "iconInactive",
      typeComp: "select",
      modelValue: (optionsValues as SwitchProps)["iconInactive"],
      label: t("label.iconInactive"),
      help: t("help.iconInactive"),
      options: ["tabler:sun", "tabler:moon"]
    },
    //Textarea
    {
      nameComp: "wrap",
      typeComp: "select",
      modelValue: (optionsValues as TextareaProps)["wrap"],
      label: t("label.wrap"),
      help: t("help.wrap"),
      options: ["off", "soft", "hard"]
    },
    {
      nameComp: "rows",
      modelValue: (optionsValues as TextareaProps)["rows"],
      label: t("label.rows"),
      help: t("help.rows"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    {
      nameComp: "maxLength",
      modelValue: (optionsValues as TextareaProps)["maxLength"],
      label: t("label.maxLength"),
      help: t("help.maxLength"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    //Button
    {
      id: "modeButton",
      nameComp: "variant",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["variant"],
      label: t("label.mode"),
      help: t("help.mode"),
      options: ["primary", "outline", "ghost"]
    },
    {
      nameComp: "size",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["size"],
      label: t("label.size"),
      help: t("help.size"),
      options: ["xs", "sm", "md", "lg", "xl"]
    },
    {
      id: "roundedButton",
      nameComp: "rounded",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["rounded"],
      label: t("label.rounded"),
      help: t("help.rounded"),
      options: ["md", "lg", "none", "full"]
    },
    {
      nameComp: "color",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["color"],
      label: t("label.color"),
      help: t("help.color"),
      options: ["neutral", "theme", "creative", "destructive"]
    },
    {
      nameComp: "icon",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["icon"],
      label: t("label.icon"),
      help: t("help.icon"),
      options: ["mdi-light:check", "mdi-light:alert-circle", "mdi-light:email", "mdi-light:lock"]
    },
    {
      nameComp: "iconPosition",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["iconPosition"],
      label: t("label.iconPosition"),
      help: t("help.iconPosition"),
      options: ["start", "end"]
    },
    {
      id: "typeButton",
      nameComp: "type",
      typeComp: "select",
      modelValue: (optionsValues as ButtonProps)["type"],
      label: t("label.type"),
      help: t("help.type"),
      options: ["icon", "button", "reset", "submit"]
    },
    //Pagination
    {
      nameComp: "pageSize",
      typeComp: "select",
      modelValue: (optionsValues as PaginationProps)["pageSize"],
      label: t("label.sizePage"),
      help: t("help.sizePage"),
      options: [2, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    },
    {
      nameComp: "pageSizes",
      typeComp: "select",
      modelValue: (optionsValues as PaginationProps)["pageSizes"],
      label: t("label.sizesSelector"),
      help: t("help.sizesSelector"),
      multiple: true,
      maxVisible: 0,
      options: [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    },
    {
      nameComp: "visiblePages",
      typeComp: "select",
      modelValue: (optionsValues as PaginationProps)["visiblePages"],
      label: t("label.visibleNumberPages"),
      help: t("help.visibleNumberPages"),
      options: [5, 10, 6, 7, 8, 9, 11]
    },
    {
      nameComp: "total",
      typeComp: "select",
      modelValue: (optionsValues as PaginationProps)["total"],
      label: t("label.total"),
      help: t("help.total"),
      options: [100, 200, 500, 1000, 2000, 3000]
    },
    {
      nameComp: "infoText",
      typeComp: "switch",
      modelValue: (optionsValues as PaginationProps)["infoText"],
      label: t("label.isInfoText"),
      help: t("help.isInfoText")
    },
    {
      nameComp: "pageSizeSelector",
      typeComp: "switch",
      modelValue: (optionsValues as PaginationProps)["pageSizeSelector"],
      label: t("label.isPageSizeSelector"),
      help: t("help.isPageSizeSelector")
    },
    {
      nameComp: "navigationButtons",
      typeComp: "switch",
      modelValue: (optionsValues as PaginationProps)["navigationButtons"],
      label: "navigationButtons",
      help: t("help.isHiddenNavigationButtons")
    },
    //Accordion
    {
      nameComp: "animationDuration",
      typeComp: "select",
      modelValue: (optionsValues as AccordionProps)["animationDuration"],
      label: t("label.animationDuration"),
      help: t("help.animationDuration"),
      options: [100, 200, 500, 700, 1000, 1500, 2000]
    },
    //Separator
    {
      nameComp: "orientation",
      modelValue: (optionsValues as SeparatorProps)["orientation"],
      label: t("label.vertical"),
      help: t("help.vertical"),
      typeComp: "select",
      options: ["horizontal", "vertical"]
    },
    {
      nameComp: "contentPosition",
      modelValue: (optionsValues as SeparatorProps)["contentPosition"],
      label: t("label.contentPosition"),
      help: t("help.contentPosition"),
      typeComp: "select",
      options: ["center", "start", "end", "full"]
    },
    {
      nameComp: "gradient",
      modelValue: (optionsValues as SeparatorProps)["gradient"],
      label: t("label.gradient"),
      help: t("help.gradient"),
      typeComp: "select",
      options: [true, 10, 30, 50, 70, 80]
    },
    {
      nameComp: "depth",
      modelValue: (optionsValues as SeparatorProps)["depth"],
      label: t("label.depth"),
      help: t("help.depth"),
      typeComp: "select",
      options: [0, 1, 2, 5, 6, 7, 3, 4]
    },
    //Dialog
    {
      id: "sizeDialog",
      nameComp: "size",
      typeComp: "select",
      modelValue: (optionsValues as DialogProps)["size"],
      label: t("label.size"),
      help: t("help.size"),
      options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"]
    },
    {
      nameComp: "position",
      modelValue: (optionsValues as DialogProps)["position"],
      label: t("label.position"),
      help: t("help.position"),
      typeComp: "select",
      options: ["top", "bottom", "center", "left", "right", "bottom-left", "top-left", "bottom-right", "top-right"]
    },
    {
      nameComp: "animated",
      modelValue: (optionsValues as DialogProps)["animated"],
      label: "animated",
      typeComp: "switch"
    },
    {
      nameComp: "closeButton",
      modelValue: (optionsValues as DialogProps)["closeButton"],
      label: t("label.closeButton"),
      help: t("help.closeButton"),
      typeComp: "switch"
    },
    {
      nameComp: "margin",
      modelValue: (optionsValues as DialogProps)["margin"],
      label: "margin",
      typeComp: "switch"
    },
    {
      nameComp: "closeOnBackdrop",
      modelValue: (optionsValues as DialogProps)["closeOnBackdrop"],
      label: "closeOnBackdrop",
      typeComp: "switch"
    },
    //FixWindow
    {
      nameComp: "strategy",
      modelValue: (optionsValues as FixWindowProps)["strategy"],
      label: t("label.typePosition"),
      help: t("help.typePosition"),
      typeComp: "select",
      options: ["absolute", "fixed"]
    },
    {
      id: "positionFixWindow",
      nameComp: "position",
      modelValue: (optionsValues as FixWindowProps)["position"],
      label: t("label.position"),
      help: t("help.position"),
      typeComp: "select",
      options: [
        "top",
        "bottom",
        "center",
        "left",
        "right",
        "bottom-left",
        "top-left",
        "bottom-right",
        "top-right",
        "center-top",
        "center-bottom",
        "center-right",
        "center-left",
        "right-top",
        "right-bottom",
        "left-top",
        "left-bottom"
      ]
    },
    {
      nameComp: "eventOpen",
      modelValue: (optionsValues as FixWindowProps)["eventOpen"],
      label: t("label.eventOpen"),
      help: t("help.eventOpen"),
      typeComp: "select",
      options: ["none", "click", "hover", "mousedown", "mouseup", "dblclick", "contextmenu"]
    },
    {
      nameComp: "eventClose",
      modelValue: (optionsValues as FixWindowProps)["eventClose"],
      label: t("label.eventClose"),
      help: t("help.eventClose"),
      typeComp: "select",
      options: ["none", "click", "hover", "mousedown", "mouseup", "dblclick", "contextmenu"]
    },
    {
      nameComp: "openDelay",
      modelValue: (optionsValues as FixWindowProps)["openDelay"],
      label: t("label.delay"),
      help: t("help.delay"),
      typeComp: "select",
      options: [
        { id: 100, value: "100 ms" },
        { id: 200, value: "200 ms" },
        { id: 300, value: "300 ms" },
        { id: 500, value: "500 ms" },
        { id: 700, value: "700 ms" },
        { id: 1000, value: "1000 ms" },
        { id: 1200, value: "1200 ms" },
        { id: 1500, value: "1500 ms" },
        { id: 2000, value: "2000 ms" }
      ]
    },
    {
      nameComp: "marginPx",
      modelValue: (optionsValues as FixWindowProps)["marginPx"],
      label: t("label.marginPx"),
      help: t("help.marginPx"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    {
      nameComp: "translatePx",
      modelValue: (optionsValues as FixWindowProps)["translatePx"],
      label: t("label.translatePx"),
      help: t("help.translatePx"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    {
      nameComp: "paddingWindow",
      modelValue: (optionsValues as FixWindowProps)["paddingWindow"],
      label: t("label.paddingWindow"),
      help: t("help.paddingWindow"),
      typeComp: "input",
      type: "number",
      maskInput: "number"
    },
    //Alert
    {
      id: "typeAlert",
      nameComp: "type",
      modelValue: (optionsValues as AlertProps)["type"],
      label: t("label.type"),
      help: t("help.type"),
      typeComp: "select",
      options: ["success", "warning", "info", "error", "neutral"]
    },
    {
      id: "positionAlert",
      nameComp: "position",
      modelValue: (optionsValues as AlertProps)["position"],
      label: t("label.position"),
      help: t("help.position"),
      typeComp: "select",
      options: ["top", "bottom", "center", "start", "end"]
    },
    {
      id: "sizeAlert",
      nameComp: "size",
      modelValue: (optionsValues as AlertProps)["size"],
      label: t("label.size"),
      help: t("help.size"),
      typeComp: "select",
      options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"]
    },
    {
      nameComp: "title",
      modelValue: (optionsValues as AlertProps)["title"],
      label: t("label.title"),
      help: t("help.title"),
      typeComp: "input"
    },
    {
      nameComp: "subtitle",
      modelValue: (optionsValues as AlertProps)["subtitle"],
      label: t("label.subtitle"),
      help: t("help.subtitle"),
      typeComp: "textarea"
    },
    {
      nameComp: "displayTime",
      modelValue: (optionsValues as AlertProps)["displayTime"],
      label: t("label.displayTime"),
      help: t("help.displayTime"),
      typeComp: "select",
      options: [1000, 2000, 3000, 4000, 5000]
    },
    //Badge
    {
      id: "modeBadge",
      nameComp: "variant",
      typeComp: "select",
      modelValue: (optionsValues as BadgeProps)["variant"],
      label: t("label.mode"),
      help: t("help.mode"),
      options: ["neutral", "primary", "secondary", "outline"]
    },
    {
      nameComp: "point",
      modelValue: (optionsValues as BadgeProps)["point"],
      label: t("label.point"),
      help: t("help.point"),
      typeComp: "switch"
    }
  ] as DemoOption[]
  return namesOptions?.length
    ? (namesOptions.reduce((result: DemoOption[], nameOption) => {
        const findOption = resultOptions.find((i) => nameOption === i.nameComp || nameOption === i.id)
        if (findOption) result.push(findOption)
        return result
      }, []) as DemoOption[])
    : resultOptions
}
