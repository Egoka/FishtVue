<script setup lang="ts">
  import FixWindow from "fishtvue/fixwindow"
  import { cn } from "../utils/tailwindHandler"
  import { ref } from "vue"

  const classDiv = [
    "flex justify-center items-center text-center",
    "size-36 p-2",
    "text-neutral-400 dark:text-neutral-500",
    "rounded-sm border-2 border-neutral-300 dark:border-neutral-700 border-dotted",
    "cursor-pointer select-none",
    "transition-all duration-500"
  ]
  const classDivActive = [
    "text-neutral-600 dark:text-neutral-300",
    "border-theme-600 dark:border-theme-400 bg-theme-600/20 dark:bg-theme-400/20"
  ]

  const classWindow = ["tracking-wide font-semibold text-xl", "px-2 py-1 rounded-sm bg-neutral-300 dark:bg-neutral-800"]

  const isOpen = ref(false)
</script>

<template>
  <div :class="cn(...classDiv, isOpen ? classDivActive : '')">
    Hover Me
    <!-- props 1.0: `class` у FixWindow теперь адресует корень-позиционер `[data-fix-window]`,
         а оформление самого «пузыря» — ключ `content` (`[data-fix-window-content]`). -->
    <FixWindow
      :classes="{ content: classWindow }"
      eventOpen="hover"
      eventClose="hover"
      v-on="{ open: () => (isOpen = true), close: () => (isOpen = false) }">
      <span class="font-asap">Opened on hover</span>
    </FixWindow>
  </div>
</template>
