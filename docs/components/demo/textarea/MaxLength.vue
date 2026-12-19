<script setup lang="ts">
  const value50 = ref()
  const value100 = ref()
</script>

<template>
  <Textarea :maxLength="50" v-model="value50"> </Textarea>
  <Textarea :maxLength="100" v-model="value100"> </Textarea>
</template>
