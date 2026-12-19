<script lang="ts">
  import { defineAsyncComponent } from "vue"
  // Issue 6: Loading/FixWindow подгружаются лениво — текстовая <Button>Save</Button> (без
  // loading и без icon-tooltip) не тянет их в синхронный chunk. Объявлены в module-scope
  // (а не в setup), чтобы определение async-компонента было стабильным для всех инстансов —
  // под polymorphic dynamic root (Issue 5) per-instance-определение не резолвилось.
  const Loading = defineAsyncComponent(() => import("fishtvue/loading/Loading.vue"))
  const FixWindow = defineAsyncComponent(() => import("fishtvue/fixwindow/FixWindow.vue"))
</script>

<script setup lang="ts">
  import { computed, onMounted, ref, useSlots } from "vue"
  import type { ButtonClassKey, ButtonEmits, ButtonProps } from "./Button"
  import Icons from "fishtvue/icons/Icons.vue"
  import Component from "fishtvue/component"
  import { cn } from "fishtvue/utils/tailwindHandler"
  import type { StyleClass } from "fishtvue/types"
  // ---BASE-COMPONENT----------------------
  const Button = new Component<"Button">()
  const options = Button.getOptions()
  // ---PROPS-EMITS-SLOTS-------------------
  const props = withDefaults(defineProps<ButtonProps>(), {
    disabled: undefined,
    loading: undefined
  })
  const emit = defineEmits<ButtonEmits>()
  const slots = useSlots()
  const { cls, raw } = Button.resolveClasses<ButtonClassKey>(props)
  // ---STATE-------------------------------
  const buttonRef = ref<HTMLElement>()
  // ---STATE-------------------------------
  const baseClasses = ref(
    "group/button relative gap-2 m-1 h-min rounded inline-flex items-center justify-center leading-none " +
      "focus:outline-none focus-visible:ring-1 " +
      "disabled:opacity-50 disabled:cursor-not-allowed " +
      "data-[loading=true]:cursor-wait " +
      "motion-safe:transition-colors motion-safe:duration-200 " +
      // Issue 15: стилизуем кнопку для печати (канон Input/Loading/Table), не прячем display:none.
      "print:border print:border-black print:bg-white print:text-black print:shadow-none"
  )
  const variantsClasses = ref({
    outline: ["border", "disabled:hover:bg-transparent"],
    ghost: ["disabled:bg-transparent", "disabled:hover:bg-transparent"]
  })
  const textColorsPrimaryClasses = ref({
    theme: [
      "text-theme-50",
      "dark:text-theme-300",
      "hover:text-theme-100",
      "group-hover/button:text-theme-100",
      "dark:hover:text-theme-200",
      "dark:group-hover/button:text-theme-200",
      "disabled:hover:text-theme-200",
      "disabled:group-hover/button:text-theme-200",
      "disabled:dark:hover:text-theme-300",
      "disabled:dark:group-hover/button:text-theme-300"
    ],
    neutral: [
      "text-neutral-800",
      "dark:text-neutral-300",
      "hover:text-neutral-900",
      "group-hover/button:text-neutral-900",
      "dark:hover:text-neutral-200",
      "dark:group-hover/button:text-neutral-200",
      "disabled:hover:text-neutral-800",
      "disabled:group-hover/button:text-neutral-800",
      "disabled:dark:hover:text-neutral-300",
      "disabled:dark:group-hover/button:text-neutral-300"
    ],
    creative: [
      "text-green-100",
      "dark:text-green-300",
      "hover:text-green-100",
      "group-hover/button:text-green-100",
      "dark:hover:text-green-200",
      "dark:group-hover/button:text-green-200",
      "disabled:hover:text-green-200",
      "disabled:group-hover/button:text-green-200",
      "disabled:dark:hover:text-green-300",
      "disabled:dark:group-hover/button:text-green-300"
    ],
    destructive: [
      "text-red-100",
      "dark:text-red-300",
      "hover:text-red-100",
      "group-hover/button:text-red-100",
      "dark:hover:text-red-200",
      "dark:group-hover/button:text-red-200",
      "disabled:hover:text-red-200",
      "disabled:group-hover/button:text-red-200",
      "disabled:dark:hover:text-red-300",
      "disabled:dark:group-hover/button:text-red-300"
    ]
  })
  const backgroundColorsPrimaryClasses = ref({
    theme: [
      "bg-theme-500",
      "hover:bg-theme-400",
      "dark:bg-theme-700",
      "dark:hover:bg-theme-800",
      "disabled:hover:bg-theme-500",
      "disabled:dark:hover:bg-theme-700",
      "active:bg-theme-600",
      "active:dark:bg-theme-700",
      "focus-visible:bg-theme-600",
      "focus-visible:dark:bg-theme-600"
    ],
    neutral: [
      "bg-neutral-200",
      "hover:bg-neutral-200/80",
      "dark:bg-neutral-800",
      "dark:hover:bg-neutral-900",
      "disabled:hover:bg-neutral-200",
      "disabled:dark:hover:bg-neutral-800",
      "active:bg-neutral-300",
      "active:dark:bg-neutral-700",
      "focus-visible:bg-neutral-300",
      "focus-visible:dark:bg-neutral-700"
    ],
    creative: [
      "bg-green-500",
      "hover:bg-green-400",
      "dark:bg-green-800",
      "dark:hover:bg-green-900",
      "disabled:hover:bg-green-500",
      "disabled:dark:hover:bg-green-800",
      "active:bg-green-700",
      "active:dark:bg-green-700",
      "focus-visible:bg-green-600",
      "focus-visible:dark:bg-green-600"
    ],
    destructive: [
      "bg-red-500",
      "hover:bg-red-400",
      "dark:bg-red-800",
      "dark:hover:bg-red-900",
      "disabled:hover:bg-red-500",
      "disabled:dark:hover:bg-red-800",
      "active:bg-red-700",
      "active:dark:bg-red-700",
      "focus-visible:bg-red-600",
      "focus-visible:dark:bg-red-600"
    ]
  })
  const ringColorsPrimaryClasses = ref({
    theme: ["ring-theme-300", "dark:ring-theme-700"],
    neutral: ["ring-neutral-300", "dark:ring-neutral-700"],
    creative: ["ring-green-300", "dark:ring-green-700"],
    destructive: ["ring-red-300", "dark:ring-red-700"]
  })
  const textColorsClasses = ref({
    theme: [
      "text-theme-600",
      "dark:text-theme-400",
      "hover:text-theme-700",
      "group-hover/button:text-theme-700",
      "dark:hover:text-theme-500",
      "dark:group-hover/button:text-theme-500",
      "disabled:hover:text-theme-800",
      "disabled:group-hover/button:text-theme-800",
      "disabled:dark:hover:text-theme-300",
      "disabled:dark:group-hover/button:text-theme-300"
    ],
    neutral: [
      "text-neutral-600",
      "dark:text-neutral-400",
      "hover:text-neutral-700",
      "group-hover/button:text-neutral-700",
      "dark:hover:text-neutral-500",
      "dark:group-hover/button:text-neutral-500",
      "disabled:hover:text-neutral-800",
      "disabled:group-hover/button:text-neutral-800",
      "disabled:dark:hover:text-neutral-300",
      "disabled:dark:group-hover/button:text-neutral-300"
    ],
    creative: [
      "text-green-600",
      "dark:text-green-400",
      "hover:text-green-700",
      "group-hover/button:text-green-700",
      "dark:hover:text-green-500",
      "dark:group-hover/button:text-green-500",
      "disabled:hover:text-green-800",
      "disabled:group-hover/button:text-green-800",
      "disabled:dark:hover:text-green-300",
      "disabled:dark:group-hover/button:text-green-300"
    ],
    destructive: [
      "text-red-600",
      "dark:text-red-400",
      "hover:text-red-700",
      "group-hover/button:text-red-700",
      "dark:hover:text-red-500",
      "dark:group-hover/button:text-red-500",
      "disabled:hover:text-red-800",
      "disabled:group-hover/button:text-red-800",
      "disabled:dark:hover:text-red-300",
      "disabled:dark:group-hover/button:text-red-300"
    ]
  })
  const backgroundColorsClasses = ref({
    theme: [
      "hover:bg-theme-200",
      "dark:hover:bg-theme-900",
      "active:bg-theme-200",
      "focus-visible:bg-theme-200",
      "dark:active:bg-theme-800",
      "dark:focus-visible:bg-theme-800"
    ],
    neutral: [
      "hover:bg-neutral-200",
      "dark:hover:bg-neutral-900",
      "active:bg-neutral-200",
      "dark:active:bg-neutral-800"
    ],
    creative: ["hover:bg-green-100", "dark:hover:bg-green-900", "active:bg-green-200", "dark:active:bg-green-800"],
    destructive: ["hover:bg-red-100", "dark:hover:bg-red-900", "active:bg-red-200", "dark:active:bg-red-800"]
  })
  const ringColorsClasses = ref({
    theme: ["ring-theme-300", "dark:ring-theme-800"],
    neutral: ["ring-neutral-300", "dark:ring-neutral-800"],
    creative: ["ring-green-300", "dark:ring-green-800"],
    destructive: ["ring-red-300", "dark:ring-red-800"]
  })
  // prettier-ignore
  const colorClasses = ref({
    theme: [
      ...textColorsClasses.value.theme,
      ...backgroundColorsClasses.value.theme,
      ...ringColorsClasses.value.theme
    ],
    neutral: [
      ...textColorsClasses.value.neutral,
      ...backgroundColorsClasses.value.neutral,
      ...ringColorsClasses.value.neutral
    ],
    creative: [
      ...textColorsClasses.value.creative,
      ...backgroundColorsClasses.value.creative,
      ...ringColorsClasses.value.creative
    ],
    destructive: [
      ...textColorsClasses.value.destructive,
      ...backgroundColorsClasses.value.destructive,
      ...ringColorsClasses.value.destructive
    ]
  })
  // prettier-ignore
  const variantClasses = ref({
    primary: {
      theme: [
        ...textColorsPrimaryClasses.value.theme,
        ...backgroundColorsPrimaryClasses.value.theme,
        ...ringColorsPrimaryClasses.value.theme
      ],
      neutral: [
        ...textColorsPrimaryClasses.value.neutral,
        ...backgroundColorsPrimaryClasses.value.neutral,
        ...ringColorsPrimaryClasses.value.neutral
      ],
      creative: [
        ...textColorsPrimaryClasses.value.creative,
        ...backgroundColorsPrimaryClasses.value.creative,
        ...ringColorsPrimaryClasses.value.creative
      ],
      destructive: [
        ...textColorsPrimaryClasses.value.destructive,
        ...backgroundColorsPrimaryClasses.value.destructive,
        ...ringColorsPrimaryClasses.value.destructive
      ]
    },
    outline: {
      theme: [...variantsClasses.value.outline, ...colorClasses.value.theme, "border-theme-200", "dark:border-theme-700"],
      neutral: [...variantsClasses.value.outline, ...colorClasses.value.neutral, "border-neutral-200", "dark:border-neutral-700"],
      creative: [...variantsClasses.value.outline, ...colorClasses.value.creative, "border-green-200", "dark:border-green-700"],
      destructive: [...variantsClasses.value.outline, ...colorClasses.value.destructive, "border-red-200", "dark:border-red-700"]
    },
    ghost: {
      theme: [...variantsClasses.value.ghost, ...colorClasses.value.theme],
      neutral: [...variantsClasses.value.ghost, ...colorClasses.value.neutral],
      creative: [...variantsClasses.value.ghost, ...colorClasses.value.creative],
      destructive: [...variantsClasses.value.ghost, ...colorClasses.value.destructive]
    }
  })
  const sizesClasses = ref({
    xs: ["text-sm", "py-1", "px-3"],
    sm: ["text-sm", "py-1.5", "px-4"],
    md: ["text-sm", "py-2", "px-4"],
    lg: ["text-base", "py-2.5", "px-5"],
    xl: ["text-base", "py-3", "px-6"]
  })
  const sizeClasses = ref({
    button: sizesClasses.value,
    icon: {
      xs: [...sizesClasses.value.xs, "p-0", "h-7", "w-7"],
      sm: [...sizesClasses.value.sm, "p-0", "h-8", "w-8"],
      md: [...sizesClasses.value.md, "p-0", "h-9", "w-9"],
      lg: [...sizesClasses.value.lg, "p-0", "h-11", "w-11"],
      xl: [...sizesClasses.value.xl, "p-0", "h-12", "w-12"]
    }
  })
  const roundedClasses = ref({
    none: "rounded-none",
    lg: "rounded-lg",
    md: "rounded-md",
    full: "rounded-full"
  })
  // ---PROPS-------------------------------
  const type = computed<ButtonProps["type"]>(() => props.type ?? "button")
  const icon = computed<ButtonProps["icon"]>(() => props.icon ?? "")
  // Issue 3: logical start/end positioning. RTL-корректность обеспечивается тем, что корневой
  // <button> — inline-flex, и его main-axis следует document direction; дополнительный CSS не нужен.
  // Физические алиасы "left"/"right" сняты в major 2026-09-06 (решение R7). Резолв намеренно
  // сводит к "end" всё, что не "start": untyped JS-потребитель, оставшийся на старом "left",
  // получит иконку в дефолтной позиции, а не исчезнувшую иконку — шаблон рендерит её только
  // для двух известных значений.
  const iconPosition = computed<"start" | "end">(() => (props.iconPosition === "start" ? "start" : "end"))
  const isLoading = computed<ButtonProps["loading"]>(() => props.loading)
  const disabled = computed<ButtonProps["disabled"]>(() => props.disabled ?? false)
  // Issue 5: polymorphic root. По умолчанию <button>; `as` позволяет <a>/<NuxtLink>/….
  const asTag = computed<NonNullable<ButtonProps["as"]>>(() => props.as ?? "button")
  const isNativeButton = computed<boolean>(() => asTag.value === "button")
  // Нативный type — только на <button>; type="icon" маппится в "button".
  const resolvedType = computed<"button" | "reset" | "submit" | undefined>(() =>
    isNativeButton.value
      ? type.value === "icon"
        ? "button"
        : (type.value as "button" | "reset" | "submit")
      : undefined
  )
  // role="button" для не-button/не-<a> корней (<a href> уже интерактивен).
  const resolvedRole = computed<"button" | undefined>(() =>
    isNativeButton.value || asTag.value === "a" ? undefined : "button"
  )
  // tabindex для не-нативно-фокусируемых корней; -1 при disabled.
  const resolvedTabindex = computed<number | undefined>(() => {
    if (isNativeButton.value || asTag.value === "a") return undefined
    return disabled.value ? -1 : 0
  })
  // disabled: нативный атрибут только на <button>; иначе aria-disabled.
  const resolvedDisabled = computed<boolean | undefined>(() =>
    isNativeButton.value && disabled.value ? true : undefined
  )
  const resolvedAriaDisabled = computed<"true" | undefined>(() =>
    !isNativeButton.value && disabled.value ? "true" : undefined
  )
  // Для icon-кнопок без явного ariaLabel и без default-slot fallback'имся
  // на имя иконки — это хоть какой-то accessible name, лучше чем «button».
  const resolvedAriaLabel = computed<string | undefined>(() => {
    if (props.ariaLabel) return props.ariaLabel
    if (type.value === "icon" && icon.value) return icon.value
    return undefined
  })
  // Issue 13: глобальный `componentsStyle` ("filled"|"outlined"|"underlined") → Button.variant.
  // Маппинг filled→primary, outlined→outline, underlined→ghost. В fallback chain стоит ниже
  // props/componentsOptions, но выше литерального default — как у Badge/Input/Select/Calendar.
  const componentsStyleVariant = computed<ButtonProps["variant"] | undefined>(() => {
    const cs = Button.componentsStyle()
    return cs === "filled" ? "primary" : cs === "outlined" ? "outline" : cs === "underlined" ? "ghost" : undefined
  })
  const variant = computed<NonNullable<ButtonProps["variant"]>>(
    () => (props?.variant as ButtonProps["variant"]) ?? options?.variant ?? componentsStyleVariant.value ?? "primary"
  )
  const size = computed<NonNullable<ButtonProps["size"]>>(
    () => (props?.size as ButtonProps["size"]) ?? options?.size ?? "md"
  )
  const rounded = computed<NonNullable<ButtonProps["rounded"]>>(
    () => (props?.rounded as ButtonProps["rounded"]) ?? options?.rounded ?? "md"
  )
  const color = computed<NonNullable<ButtonProps["color"]>>(
    () => (props?.color as ButtonProps["color"]) ?? options?.color ?? "neutral"
  )
  // Корень: база → variant → size → rounded → state → options.classes.root → props.classes.root →
  // options.class → props.class (dev-patterns §2 D) — сегменты потребителя всегда последние.
  const classBase = computed<StyleClass>(() =>
    cls(
      "root",
      baseClasses.value,
      variantClasses.value?.[variant.value]?.[color.value],
      sizeClasses.value[type.value === "icon" ? "icon" : "button"][size.value],
      roundedClasses.value[rounded.value],
      disabled.value && "opacity-50 cursor-not-allowed"
    )
  )
  // Hand-off в корень `Icons` (`:class` ребёнка = его корень): `raw` отдаёт классы потребителя
  // без setStyle-префикса — компилирует их сам Icons (dev-patterns §4).
  const classIcon = computed<StyleClass>(() =>
    cn(
      "inline-flex items-center",
      variant.value === "primary" ? textColorsPrimaryClasses.value[color.value] : textColorsClasses.value[color.value],
      raw("icon")
    )
  )
  // Hand-off в корень `Loading`. Тип — `string` (а не `StyleClass`), иначе `['absolute', classLoading]`
  // в шаблоне схлопывается во вложенный массив, которого `class` ребёнка не принимает.
  const classLoading = computed<string>(() => raw("loading"))
  // ---METHODS-----------------------------
  function focus(options?: FocusOptions) {
    buttonRef.value?.focus(options)
  }

  function blur() {
    buttonRef.value?.blur()
  }

  defineExpose({
    // ---STATE-------------------------
    buttonRef,
    // ---PROPS-------------------------
    variant,
    size,
    rounded,
    color,
    classBase,
    classIcon,
    // ---METHODS-----------------------
    focus,
    blur
  })
  // ---MOUNT-UNMOUNT-----------------------
  // `Button.initStyle()` НЕ вызывается тут: базовый `Component.__hooks()` уже регистрирует
  // `onServerPrefetch + vueOnMounted` → `initStyle()` (см. lib/component/index.ts:79–84).
  onMounted(() => {
    // Dev-warning: icon-кнопка без accessible name (нет ariaLabel и нет default-slot,
    // даже tooltip-контента не будет) — screen-reader озвучит как «button», что
    // нарушает WCAG 2.1 SC 4.1.2.
    if (process.env.NODE_ENV !== "production" && type.value === "icon" && !props.ariaLabel && !slots.default) {
      console.warn(
        "[FishtVue Button] icon-only button without aria-label or default slot is inaccessible. " +
          "Pass `:aria-label` or provide a default slot with descriptive content."
      )
    }
  })
</script>
<template>
  <component
    :is="asTag"
    ref="buttonRef"
    data-button
    :type="resolvedType"
    :role="resolvedRole"
    :tabindex="resolvedTabindex"
    :class="classBase"
    :data-loading="isLoading"
    :aria-label="resolvedAriaLabel"
    :disabled="resolvedDisabled"
    :aria-disabled="resolvedAriaDisabled"
    @click="(e: MouseEvent) => emit('click', e)">
    <template v-if="type === 'icon'">
      <Icons v-if="icon" data-button-icon :type="icon" :class="classIcon" />
      <Loading v-if="isLoading" data-button-loading type="simple" :size="25" :class="['absolute', classLoading]" />
      <FixWindow
        v-if="slots.default"
        strategy="absolute"
        mode="filled"
        :class="roundedClasses[rounded]"
        :open-delay="1000"
        :padding-window="40">
        <slot name="default" />
      </FixWindow>
    </template>
    <template v-else>
      <slot v-if="slots.start" name="start" />
      <Icons v-if="icon && iconPosition === 'start'" data-button-icon :type="icon" :class="classIcon" />
      <slot name="default" />
      <Icons v-if="icon && iconPosition === 'end'" data-button-icon :type="icon" :class="classIcon" />
      <Loading v-if="isLoading" data-button-loading type="simple" :class="['-me-2', classLoading]" />
      <slot v-if="slots.end" name="end" />
    </template>
  </component>
</template>
