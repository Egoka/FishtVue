<script setup lang="ts">
  const value3 = ref()
  const value5 = ref()
  const value10 = ref()
</script>

<template>
  <Textarea :rows="3" v-model="value3"> </Textarea>
  <Textarea :rows="5" v-model="value5"> </Textarea>
  <Textarea :rows="10" v-model="value10"> </Textarea>
</template>
