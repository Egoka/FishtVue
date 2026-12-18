<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { icons } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :groups="icons(t)"></Menu>
</template>
