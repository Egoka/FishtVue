<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { groupClass } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :groups="groupClass(t)" class="w-36"></Menu>
</template>
