<script setup lang="ts">
  import Icons from "fishtvue/icons"
</script>

<template>
  <div class="flex gap-4 text-theme-700 dark:text-theme-300">
    <Icons v-for="name in ['Home', 'Eye', 'EyeSlash', 'Bell']" :key="name" :type="name" class="size-6" />
  </div>
</template>
