<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { groupsMenuSeparatorMini } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :separator="{ isVisible: true, icon: 'chevron-down' }" :groups="groupsMenuSeparatorMini(t)"> </Menu>
</template>
