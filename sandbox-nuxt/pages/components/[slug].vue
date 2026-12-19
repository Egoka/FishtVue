<script setup lang="ts">
  import { computed } from "vue"
  import { useRoute } from "#app"
  import ComponentRoute from "@playground/components/ComponentRoute.vue"

  const route = useRoute()
  const slug = computed(() => String(route.params.slug ?? ""))
</script>

<template>
  <ComponentRoute :slug="slug" />
</template>
