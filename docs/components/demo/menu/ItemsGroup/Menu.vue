<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { groupsMenu } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :groups="groupsMenu(t)" icons></Menu>
</template>
