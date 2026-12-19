<script setup lang="ts">
  import { FishtVueSymbol } from "fishtvue/config"
  import { useI18n } from "vue-i18n"
  import type { MenuItemData } from "fishtvue/menu"

  const { t, locale, locales, setLocale } = useI18n()
  const instance = inject(FishtVueSymbol)
  watch(locale, (code) => instance?.setActiveLocale(code), { immediate: true })
  const groupsLocales = computed(() => [
    {
      items: locales.value?.map((loc) => ({
        title: loc.name,
        // icon: `flag:${loc.flag}-4x3`,
        code: loc.code,
        class: locale.value === loc.code ? "bg-neutral-200 dark:bg-neutral-900" : ""
      }))
    }
  ])
  function selectLocale(_event: MouseEvent | TouchEvent, item: MenuItemData) {
    if ("code" in item && (item.code === "ru" || item.code === "en")) setLocale(item.code)
  }
</script>

<template>
  <Button variant="ghost" :aria-label="t('SwitchLanguage')" class="button-locales px-2 size-9">
    <span aria-hidden="true" class="font-semibold text-sm">{{ locale.toUpperCase() }}</span>
    <FixWindow
      :openDelay="3"
      class="hidden lg:flex lg:border-transparent px-2 py-0.5 rounded-xs bg-neutral-100 dark:bg-neutral-900">
      {{ t("SwitchLanguage") }}
    </FixWindow>
    <FixWindow eventOpen="click" eventClose="click" position="bottom">
      <Menu
        :groups="groupsLocales"
        v-bind="{ classes: { itemIcon: 'w-6 opacity-100 rounded' } }"
        @item-click="selectLocale" />
    </FixWindow>
  </Button>
</template>
