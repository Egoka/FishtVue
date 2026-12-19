<script setup lang="ts">
  const { t } = useI18n()
  import { groupsMenuSeparatorMini } from "~/components/demo/menu/dataForExamples"
</script>

<template>
  <Menu :separator="{ visible: true, icon: 'chevron-down' }" :groups="groupsMenuSeparatorMini(t)"> </Menu>
</template>
