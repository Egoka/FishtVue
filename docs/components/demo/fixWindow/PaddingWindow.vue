<script setup lang="ts">
  import { classDiv, classWindow } from "~/components/demo/fixWindow/dataForExamples"
  import { useMediaQuery } from "@vueuse/core"
  import { cn } from "~/composables/tailwindHandler"

  const { t } = useI18n()
  const wide = useMediaQuery("(min-width: 768px)")
  const dataPaddings = computed(() => (wide.value ? [100, 130, 150, 170, 200] : [20]))
</script>

<template>
  <p class="max-w-prose text-sm">{{ t("title.paddingHint") }}</p>
  <div class="flex w-auto gap-2 justify-center items-center flex-wrap">
    <div v-for="(padding, key) in dataPaddings" :key="key" :class="cn(...classDiv, 'size-22 m-5 p-0')">
      <div :class="cn(classWindow, 'bg-transparent dark:bg-transparent')">{{ padding }} px</div>
      <FixWindow
        :modelValue="wide ? true : undefined"
        :eventOpen="wide ? 'none' : 'click'"
        :eventClose="wide ? 'none' : 'click'"
        :paddingWindow="padding">
        <div class="size-8 bg-theme-600/80 dark:bg-theme-400/80 rounded-sm"></div>
      </FixWindow>
    </div>
  </div>
</template>
