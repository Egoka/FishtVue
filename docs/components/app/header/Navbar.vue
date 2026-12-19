<script setup lang="ts">
  import { useDocNavigation } from "~/composables/useDocNavigation"
  import { useRoute } from "vue-router"
  import { useI18n } from "vue-i18n"
  import { useScroll } from "@vueuse/core"

  const route = useRoute()
  const { locale } = useI18n()
  const { theme } = useAppConfig()
  const { data: navigation } = useDocNavigation()
  const isSidebarOpen = ref(false)
  watch(
    () => route.path,
    () => {
      isSidebarOpen.value = false
    }
  )
  const { arrivedState } = useScroll(globalThis.window)
  const { top } = toRefs(arrivedState)
</script>

<template>
  <nav class="flex items-center gap-2 md:gap-0">
    <AppSearch />
    <div class="hidden md:flex items-center">
      <AppThemeToggle />
      <AppLocaleSwitch />
      <NuxtLink
        v-for="link in theme.socialLinks"
        :key="link.link"
        :to="link.link"
        :aria-label="link.icon"
        target="_blank"
        class="w-9 h-9 bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center rounded-lg text-xl flex-shrink-0">
        <AppIcons :icon="`simple-icons:${link.icon}`" />
      </NuxtLink>
    </div>
    <div class="md:hidden flex items-center">
      <Button
        variant="outline"
        data-navigation-trigger
        :aria-label="locale === 'ru' ? 'Открыть меню' : 'Open menu'"
        :aria-expanded="isSidebarOpen"
        @click="isSidebarOpen = true"
        class="m-0 px-2"
        :class="[!top ? 'border-transparent bg-neutral-50 dark:bg-neutral-900' : 'border-neutral-200']">
        <svg
          aria-hidden="true"
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </Button>
      <Dialog
        v-model="isSidebarOpen"
        teleport="#teleports"
        position="left"
        close-button
        :margin="false"
        class="bg-white dark:bg-neutral-900 h-screen border border-neutral-200 dark:border-neutral-700 rounded-none !pt-16">
        <div class="flex items-center justify-around mx-8">
          <AppThemeToggle />
          <AppLocaleSwitch />
        </div>
        <Separator class="my-2" :gradient="5"></Separator>
        <div class="h-full overflow-y-auto max-h-[calc(100vh-8rem)]">
          <DocSidebar :items="navigation ?? []" class="overflow-auto" />
        </div>
      </Dialog>
    </div>
  </nav>
</template>
