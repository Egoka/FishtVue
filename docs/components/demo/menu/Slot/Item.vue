<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import { groupsMenuMini } from "~/components/demo/menu/dataForExamples"

  const { t } = useI18n()
</script>

<template>
  <Menu :groups="groupsMenuMini(t)">
    <template #item="{ data }">
      <span class="w-full p-4 text-center">{{ data.title }}</span>
    </template>
  </Menu>
</template>
