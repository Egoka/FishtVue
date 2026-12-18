<script setup lang="ts">
  import type { GroupMenu } from "fishtvue/menu"
  import { useI18n } from "vue-i18n"
  import { FishtVueSymbol, type FishtVue } from "fishtvue/config"

  const { t, locale, locales, setLocale } = useI18n()
  type GroupLocale = GroupMenu & { code: Parameters<typeof setLocale>[0] }

  const FishtVueInstance = inject<FishtVue>(FishtVueSymbol)
  if (FishtVueInstance) FishtVueInstance.setActiveLocale(locale.value)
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
  function selectLocale(item: GroupLocale) {
    setLocale(item.code)
  }
</script>

<template>
  <Button mode="ghost" id="button-locales" class="button-locales px-2 size-9">
    <AppIcons icon="meteor-icons:language" class="w-6" />
    <FixWindow
      :delay="3"
      class="hidden lg:flex lg:border-transparent px-2 py-0.5 rounded-xs bg-neutral-100 dark:bg-neutral-900">
      {{ t("SwitchLanguage") }}
    </FixWindow>
    <FixWindow eventOpen="click" eventClose="click" position="bottom">
      <Menu
        :groups="groupsLocales"
        :styles="{ class: { itemIcon: 'w-6 opacity-100 rounded' } }"
        @on-click="(_: any, item: GroupLocale) => selectLocale(item)" />
    </FixWindow>
  </Button>
</template>
