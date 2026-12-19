<script setup lang="ts">
  const { t } = useI18n()
  import { groupsMenuSubmenuMini } from "~/components/demo/menu/dataForExamples"
</script>

<template>
  <Menu :fixWindowProps="{ eventOpen: 'click' }" :groups="groupsMenuSubmenuMini(t)"> </Menu>
</template>
