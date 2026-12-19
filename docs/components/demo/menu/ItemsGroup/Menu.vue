<script setup lang="ts">
  const { t } = useI18n()
  import Menu from "fishtvue/menu"
  import { groupsMenu } from "~/components/demo/menu/dataForExamples"
</script>

<template>
  <Menu :groups="groupsMenu(t)" onlyIcons></Menu>
</template>
