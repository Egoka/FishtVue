<script setup lang="ts">
  import { useMediaQuery } from "@vueuse/core"
  const narrow = useMediaQuery("(max-width: 767px)")
  const { t } = useI18n()
  import { openAlert } from "#fishtvue/alert"
  import { groupsMenu, groupsMenuMini, groupHorizontal } from "~/components/demo/menu/dataForExamples"
  function open(title: string) {
    openAlert({ title: title, displayTime: 2000, position: "top" })
  }
</script>

<template>
  <div data-horizontal-menu class="flex w-full min-w-0 flex-col items-center gap-4">
    <Menu
      class="max-w-full"
      orientation="horizontal"
      :groups="[
        {
          title: t('title.Main'),
          items: [
            {
              title: t('title.Home'),
              icon: 'heroicons:home'
            },
            {
              title: t('title.Profile'),
              icon: 'heroicons:user-circle'
            },
            {
              title: t('title.Messages'),
              icon: 'heroicons:chat-bubble-left'
            }
          ]
        }
      ]">
    </Menu>
    <div class="w-full min-w-0">
      <div class="col-span-full my-5">
        <Menu
          :title="t('title.myAccount')"
          :groups="groupsMenuMini(t)"
          :separator="{ gradient: [10, 50] }"
          orientation="horizontal"
          class="max-w-full mx-auto"
          @item-click="(_: MouseEvent | TouchEvent, item: { title?: string }) => open(item.title ?? '')" />
      </div>
      <div class="col-span-full my-5">
        <Menu
          :title="t('title.myAccount')"
          :groups="groupHorizontal(t)"
          :separator="{ gradient: [10, 50] }"
          orientation="horizontal"
          class="max-w-full mx-auto"
          @item-click="(_: MouseEvent | TouchEvent, item: { title?: string }) => open(item.title ?? '')" />
      </div>
      <div class="col-span-full my-5">
        <Menu
          :title="t('title.myAccount')"
          :groups="groupHorizontal(t)"
          :separator="{ gradient: [10, 50] }"
          orientation="horizontal"
          :only-icons="!narrow"
          class="max-w-full mx-auto"
          @item-click="(_: MouseEvent | TouchEvent, item: { title?: string }) => open(item.title ?? '')" />
      </div>
      <div class="col-span-full my-5">
        <Menu
          :separator="{ gradient: [20, 20] }"
          :groups="groupsMenu(t)"
          orientation="horizontal"
          class="max-w-full mx-auto"
          @item-click="(_: MouseEvent | TouchEvent, item: { title?: string }) => open(item.title ?? '')" />
      </div>
    </div>
  </div>
</template>
