<script setup lang="ts">
  const valueOn = ref("")
  const valueOff = ref("")
</script>

<template>
  <Textarea autocomplete="on" v-model="valueOn"> </Textarea>
  <Textarea autocomplete="off" v-model="valueOff"> </Textarea>
</template>
