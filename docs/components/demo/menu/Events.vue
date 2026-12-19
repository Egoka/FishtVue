<script setup lang="ts">
  const { t } = useI18n()
  import { openAlert } from "#fishtvue/alert"
  import { groupHorizontal } from "~/components/demo/menu/dataForExamples"

  function open(title: string, subtitle: string) {
    openAlert({ title, subtitle, displayTime: 2000, position: "top", type: "neutral" })
  }
</script>

<template>
  <Menu
    :groups="groupHorizontal(t)"
    @item-active="(_: any, item: any) => open(`Hovered`, item.title)"
    @item-click="(_: any, item: any) => open(`Clicked`, item.title)">
  </Menu>
</template>
