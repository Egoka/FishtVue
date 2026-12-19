<script setup lang="ts">
  import { ref } from "vue"
  import InputLayout from "fishtvue/inputlayout"

  const value = ref("")
</script>

<template>
  <InputLayout v-slot="{ id }" :value="value" label="InputLayout" clearable v-on="{ clear: () => (value = '') }">
    <input :id="id" v-model="value" class="min-w-0 w-full bg-transparent p-2" />
  </InputLayout>
</template>
