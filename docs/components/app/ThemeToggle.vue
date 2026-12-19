<script lang="ts">
  type Theme = {
    name: "light" | "dark" | "system"
  }
</script>
<script setup lang="ts">
  import { ref } from "vue"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const colorMode = useColorMode()

  const themes = ref<Theme[]>([
    {
      name: "light"
    },
    {
      name: "dark"
    },
    {
      name: "system"
    }
  ])
  const activeTheme = ref<Theme>(themes.value.find((i) => i.name === colorMode.preference) ?? themes.value[0])

  function switchTheme() {
    const newTHemeIndex = themes.value.findIndex((i) => i.name === colorMode.preference) + 1
    const newTheme = themes.value[themes.value.length !== newTHemeIndex ? newTHemeIndex : "0"]
    if (newTheme && newTheme?.name) {
      setTheme(newTheme.name)
      activeTheme.value = newTheme
    }
  }

  function setTheme(newTheme: string) {
    colorMode.preference = newTheme
    if (newTheme !== "system") colorMode.value = newTheme
  }
</script>

<template>
  <Button variant="ghost" class="group px-2 size-9" :aria-label="t('SwitchTheme')" @click="switchTheme">
    <svg
      aria-hidden="true"
      class="size-5 text-neutral-700 dark:text-neutral-200"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round">
      <path v-if="activeTheme.name === 'dark'" d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z" />
      <g v-else-if="activeTheme.name === 'light'">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
      </g>
      <path v-else d="M3 4h18v13H3zM8 21h8m-4-4v4" />
    </svg>
    <FixWindow
      :openDelay="3"
      class="hidden lg:flex lg:border-transparent px-2 py-0.5 rounded-xs bg-neutral-100 dark:bg-neutral-900">
      {{ t("SwitchTheme") }}
    </FixWindow>
  </Button>
</template>
