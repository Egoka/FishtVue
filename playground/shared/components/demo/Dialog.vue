<script setup lang="ts">
  import { ref } from "vue"
  import DemoForm from "@playground/components/demo/Form.vue"
  import Button from "fishtvue/button"
  import Dialog from "fishtvue/dialog"

  defineProps<{ teleport?: string }>()
  const dialog = ref(false)
</script>

<template>
  <div class="relative">
    <Button v-on="{ click: () => (dialog = true) }">Dialog</Button>
    <!-- props 1.0: `class` у Dialog теперь корень `[data-dialog]`, а карточка — ключ `content`.
         `p-0` снимает отступы именно карточки, поэтому уезжает в `classes.content`. -->
    <Dialog
      v-model="dialog"
      :teleport="teleport"
      position="center"
      close-button
      :classes="{ content: 'p-0' }"
      size="md">
      <template #default>
        <div class="p-5">
          <h3 class="text-base font-semibold leading-6 text-gray-900 dark:text-gray-400">Authentication</h3>
          <DemoForm />
        </div>
      </template>
    </Dialog>
  </div>
</template>
