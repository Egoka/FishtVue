<script lang="ts" setup>
  const { t } = useI18n()
  const classRef = ref(false)
  const classItem = ref(false)
  const classTitle = ref(false)
  const classPanel = ref(false)
  const items = ref([
    {
      open: true,
      title: t("content.accordion.style.title"),
      subtitle: t("content.accordion.style.subtitle")
    }
  ])
</script>
<template>
  <div class="flex flex-wrap justify-center">
    <Switch v-model="classRef" :label="t('label.class')" switchingType="switch" />
    <Switch v-model="classItem" :label="t('label.classItem')" switchingType="switch" />
    <Switch v-model="classTitle" :label="t('label.classTitle')" switchingType="switch" />
    <div data-panel-style><Switch v-model="classPanel" :label="t('label.classPanel')" switchingType="switch" /></div>
  </div>
  <Separator></Separator>
  <Accordion
    :classes="{
      item: classItem ? 'custom-accordion-class' : '',
      panel: classPanel ? 'custom-accordion-class' : '',
      title: classTitle ? 'custom-accordion-class' : ''
    }"
    :class="classRef ? 'custom-accordion-class' : ''"
    :items="items">
  </Accordion>
</template>

<style scoped>
  .custom-accordion-class {
    --pattern-fg: color-mix(in oklab, var(--color-theme-500) 40%, transparent);
    background-size: 10px 10px;
    background-image: repeating-linear-gradient(
      315deg,
      var(--pattern-fg) 0,
      var(--pattern-fg) 1px,
      transparent 0,
      transparent 50%
    );
  }

  :deep(.custom-accordion-class) {
    --pattern-fg: color-mix(in oklab, var(--color-theme-500) 40%, transparent);
    background-size: 10px 10px;
    background-image: repeating-linear-gradient(
      315deg,
      var(--pattern-fg) 0,
      var(--pattern-fg) 1px,
      transparent 0,
      transparent 50%
    );
  }
</style>
