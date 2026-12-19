<script setup lang="ts">
  const { t } = useI18n()
  import { groupsMenu } from "~/components/demo/menu/dataForExamples"
</script>

<template>
  <Menu :groups="groupsMenu(t)" class="max-w-full"></Menu>
</template>
