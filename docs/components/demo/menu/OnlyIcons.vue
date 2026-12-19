<script setup lang="ts">
  import { onlyIcons } from "~/components/demo/menu/dataForExamples"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const isOnlyIcons = ref(false)
</script>
<template>
  <div class="flex flex-col gap-3 sm:flex-row items-center w-full h-full p-2">
    <div class="flex justify-center items-center w-full sm:w-2/6 h-full">
      <Menu :onlyIcons="isOnlyIcons" :groups="onlyIcons(t)"></Menu>
    </div>
    <Separator orientation="vertical" :depth="3" class="hidden sm:flex h-full"></Separator>
    <div class="flex justify-center items-center w-full sm:w-4/6 h-full">
      <Switch switchingType="switch" v-model="isOnlyIcons" :label="t('label.onlyIcons')" :help="t('help.onlyIcons')" />
    </div>
  </div>
</template>
