<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { groupsMenuSubmenuMini } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :paramsWindowMenu="{ eventOpen: 'click' }" :groups="groupsMenuSubmenuMini(t)"> </Menu>
</template>
