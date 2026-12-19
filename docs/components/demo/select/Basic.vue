<script setup lang="ts">
  const { locale } = useI18n()
  const selectedValue = ref()
  const options = computed(() => (locale.value === "ru" ? ["Яблоко", "Банан", "Вишня"] : ["Apple", "Banana", "Cherry"]))
</script>

<template>
  <Select v-model="selectedValue" :options="options" clearable />
  <output v-if="selectedValue">{{ selectedValue }}</output>
</template>
