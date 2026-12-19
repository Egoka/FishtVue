<script setup lang="ts">
  import { groupsMenuMini } from "~/components/demo/menu/dataForExamples"
  const { t } = useI18n()
</script>
<template>
  <Menu :title="t('title.mainMenu')" :groups="groupsMenuMini(t)"></Menu>
</template>
