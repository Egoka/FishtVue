<script setup lang="ts">
  const valueSoft = ref()
  const valueHard = ref()
  const valueOff = ref()
</script>

<template>
  <Textarea wrap="soft" v-model="valueSoft"> </Textarea>
  <Textarea wrap="hard" v-model="valueHard"> </Textarea>
  <Textarea wrap="off" v-model="valueOff"> </Textarea>
</template>
