<script setup lang="ts">
  import { openAlert } from "#fishtvue/alert"
  import { useI18n } from "vue-i18n"

  const { t } = useI18n()
  const positions = ["top", "start", "center", "end", "bottom"] as const
  function openDialog(position: (typeof positions)[number]) {
    openAlert({
      type: "neutral",
      title: t("content.alert.type.neutral.title"),
      subtitle: t("content.alert.type.neutral.subtitle"),
      displayTime: 4000,
      position
    })
  }
</script>

<template>
  <div class="grid grid-cols-3 gap-y-10 gap-x-12">
    <Button v-for="position in positions" :key="position" @click="openDialog(position)">
      {{ String(position).toLowerCase() }}
    </Button>
  </div>
</template>
