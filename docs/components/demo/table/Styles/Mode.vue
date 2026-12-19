<script setup lang="ts">
import type {TableProps} from "fishtvue/table"
import type {FormProps} from "#fishtvue/form"
import generateData from "~/components/demo/table/dataForExample";
import {dataSelectMode} from "~/components/demo/configOptions";
import {useI18n} from "vue-i18n";
import { useAsyncData } from "#imports";

const {t} = useI18n()
const { data } = useAsyncData("tableStylesMode", () =>
    Promise.resolve(generateData(500, 'fruits', ['name', 'color', 'weightGrams',]))
);
const modeStyle = ref<FormProps["mode"]>()
</script>

<template>
  <Select
      :label="t('label.mode')"
      :help="t('help.mode')"
      :options="dataSelectMode"
      :model-value="modeStyle" @update:model-value="modeStyle = $event === 'filled' || $event === 'outlined' || $event === 'underlined' ? $event : undefined"/>
  <Separator></Separator>
  <Table columns summary filter :mode="modeStyle" :data-source="data as any[]" :visibleRows="5"></Table>
</template>