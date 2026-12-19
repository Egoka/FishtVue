<script setup lang="ts">
  import { ref, useId } from "vue"
  import Label from "fishtvue/label"

  const id = useId()
  const required = ref(true)
</script>

<template>
  <div class="grid gap-3">
    <Label
      :for-id="id"
      class="static pointer-events-auto cursor-pointer h-auto translate-y-0 translate-x-0"
      :classes="{ text: 'top-0' }"
      label="Email"
      label-mode="static"
      :required="required" />
    <input :id="id" type="email" placeholder="name@example.org" :required="required" class="rounded border p-2" />
    <button type="button" class="underline" @click="required = !required">± *</button>
  </div>
</template>
