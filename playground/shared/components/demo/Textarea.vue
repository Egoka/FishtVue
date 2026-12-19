<script setup lang="ts">
  import { ref } from "vue"
  import Textarea from "fishtvue/textarea"
  const value = ref("")
</script>

<template>
  <Textarea label="Message" v-model="value"></Textarea>
</template>
