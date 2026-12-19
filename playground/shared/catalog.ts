import { defineAsyncComponent } from "vue"

export const catalog = [
  {
    title: "Form",
    description:
      "Components for building and managing forms, including input controls, selection, layout, and accessibility.",
    items: [
      {
        name: "Layout",
        slug: "layout",
        subtitle:
          "A wrapper component used to render labels, validation, and layout structure for form inputs. Commonly used internally by input-related components to ensure consistent styling and behavior.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Layout.vue"))
      },
      {
        name: "Input",
        slug: "input",
        subtitle: "Standard text input field with additional features like validation and masking.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Input.vue"))
      },
      {
        name: "Select",
        slug: "select",
        subtitle: "Dropdown select component with support for multiple selection and custom options.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Select.vue"))
      },
      {
        name: "Calendar",
        slug: "calendar",
        subtitle: "Calendar, DatePicker and TimePicker share date and time values.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Calendar.vue"))
      },
      {
        name: "Switch",
        slug: "switch",
        subtitle: "Toggle component for binary input with accessibility features.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Switch.vue"))
      },
      {
        name: "Textarea",
        slug: "textarea",
        subtitle: "Multi-line text input for longer messages and descriptions.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Textarea.vue"))
      },
      {
        name: "Form",
        slug: "form",
        subtitle:
          "A powerful and flexible form container component designed to manage the structure, validation, and submission of form elements. It provides a unified interface for working with form inputs, integrates with validation libraries, and supports scoped slots for custom layout and field rendering. The Form component ensures consistency across form elements and simplifies the process of building complex, interactive forms.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Form.vue"))
      }
    ]
  },
  {
    title: "Button",
    description: "Interactive action components.",
    items: [
      {
        name: "Button",
        slug: "button",
        subtitle: "Versatile button component with multiple styling options and states.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Button.vue"))
      }
    ]
  },
  {
    title: "Data",
    description: "Components for displaying and navigating through structured data.",
    items: [
      {
        name: "Table",
        slug: "table",
        subtitle:
          "A flexible data table component with support for sorting, filtering, pagination, and custom cell content. Designed for responsive layouts and interactive data display.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Table.vue"))
      },
      {
        name: "Pagination",
        slug: "pagination",
        subtitle: "Component for paginating large datasets with navigation controls.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Pagination.vue"))
      },
      {
        name: "Virtual Scroller",
        slug: "virtual-scroller",
        subtitle:
          "Windowing primitive that renders only the visible slice of a large list. Supports variable height, lazy loading, grid orientation and a macOS-style scrollbar (overlay / thin).",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/VirtualScroller.vue"))
      }
    ]
  },
  {
    title: "Panel",
    description: "Layout containers and visual separation components.",
    items: [
      {
        name: "Accordion",
        slug: "accordion",
        subtitle: "Expandable sections to show or hide content interactively.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Accordion.vue"))
      },
      {
        name: "Split",
        slug: "split",
        subtitle: "Split view layout component for resizable panels.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Split.vue"))
      },
      {
        name: "Separator",
        slug: "separator",
        subtitle: "Visual divider for separating content areas.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Separator.vue"))
      }
    ]
  },
  {
    title: "Overlay",
    description: "Modal and floating window components that appear above other content.",
    items: [
      {
        name: "Dialog",
        slug: "dialog",
        subtitle: "Modal dialog component for confirmations, messages, and embedded forms.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Dialog.vue"))
      },
      {
        name: "Fix window",
        slug: "fix-window",
        subtitle: "Fixed position window that remains on screen regardless of scroll.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/FixWindow.vue"))
      }
    ]
  },
  {
    title: "Menu",
    description: "Navigation and dropdown menu components.",
    items: [
      {
        name: "Menu",
        slug: "menu",
        subtitle: "Dropdown menu with nested submenu support and keyboard navigation.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Menu.vue"))
      }
    ]
  },
  {
    title: "Messages",
    description: "Components for displaying notifications and status messages.",
    items: [
      {
        name: "Alert",
        slug: "alert",
        subtitle: "Displays alerts, warnings, and success/error messages.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Alert.vue"))
      }
    ]
  },
  {
    title: "Misc",
    description: "Various utility components that enhance the user interface.",
    items: [
      {
        name: "Badge",
        slug: "badge",
        subtitle: "Status label used to show counts, states, or categories.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Badge.vue"))
      },
      {
        name: "Loading",
        slug: "loading",
        subtitle: "Loading spinner to indicate asynchronous actions or pending state.",
        wide: false,
        demo: defineAsyncComponent(() => import("./components/demo/Loading.vue"))
      },
      {
        name: "Icons",
        slug: "icons",
        subtitle: "Icon system supporting multiple icon packs and dynamic rendering.",
        wide: true,
        demo: defineAsyncComponent(() => import("./components/demo/Icons.vue"))
      }
    ]
  }
]

export const components = catalog.flatMap((group) => group.items)
