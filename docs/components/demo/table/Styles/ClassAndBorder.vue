<script setup lang="ts">
import type {TableProps} from "fishtvue/table"
import generateData from "~/components/demo/table/dataForExample";
import {useI18n} from "vue-i18n";
import { useAsyncData } from "#imports";

const {t} = useI18n()
const { data } = useAsyncData("tableStylesClassAndBorder", () =>
    Promise.resolve(generateData(50, 'fruits', ['name', 'color', 'weightGrams',]))
);
const zones = ref<TableProps["classes"]>({})
const borders = ref<TableProps["classes"]>({})
const styles = computed(() => ({classes: {...zones.value, ...borders.value}}))
const classesDataSelect = ref([
  {id: 'body', value: 'body', key: {body: 'p-1.5 demoTableZone'}},
  {id: 'toolbar', value: 'toolbar', key: {toolbar: 'justify-end items-end demoTableZone'}},
  {id: 'viewport', value: 'viewport', key: {viewport: 'demoTableZone'}},
  {id: 'header', value: 'header', key: {header: 'demoTableZone'}},
  {id: 'footer', value: 'footer', key: {footer: 'demoTableZone'}},
  {id: 'table', value: 'table', key: {table: 'demoTableZone'}},
  {id: 'thead', value: 'thead', key: {thead: 'demoTableZone'}},
  {id: 'tbody', value: 'tbody', key: {tbody: 'demoTableZone'}},
  {id: 'tfoot', value: 'tfoot', key: {tfoot: 'demoTableZone'}},
  {
    id: 'group',
    value: 'group',
    key: {group: 'text-left text-gray-800 dark:text-gray-300 px-6 py-2 pr-3 pl-10 sm:pl-12 demoTableZone'}
  },
  {
    id: 'groupText',
    value: 'groupText',
    key: {groupText: 'left-10 sm:left-12 flex items-center w-fit min-h-[2.5rem] truncate demoTableZone'}
  },
  {id: 'pagination', value: 'pagination', key: {pagination: 'demoTableZone'}},
])
const borderDataSelect = ref([
  {id: 'table', value: 'table', key: {borderTable: 'border-1 border-theme-200 dark:border-theme-700'},},
  {id: 'header', value: 'header', key: {borderHeader: 'border-b-1 border-theme-200 dark:border-theme-700'},},
  {id: 'filter', value: 'filter', key: {borderFilter: 'border-r-1 border-theme-200 dark:border-theme-700'},},
  {id: 'head', value: 'head', key: {borderHead: 'border-b-1 border-theme-200 dark:border-theme-700'},},
  {id: 'cell', value: 'cell', key: {borderCell: 'border-r-1 border-b-1 border-theme-200 dark:border-theme-700'},},
  {id: 'summary', value: 'summary', key: {borderSummary: 'border-t-1 border-theme-200 dark:border-theme-700'},},
  {id: 'pagination', value: 'pagination', key: {borderPagination: 'border-t-1 border-theme-200 dark:border-theme-700'},},
  {id: 'footer', value: 'footer', key: {borderFooter: 'border-t-1 border-theme-200 dark:border-theme-700'},},
])
</script>

<template>
  <div class="flex flex-wrap justify-center">
    <Select :classes="{ base: 'm-2 w-[9rem] mb-0 rounded-md' }"
        :label="t('label.tableZones')"
        :help="t('help.tableZones')"
        clearable
        multiple
        :max-visible="0"
        :searchable="false"
        :options="classesDataSelect"
        @update:model-value="value => zones = (Array.isArray(value) ? value : []).reduce((result,item)=>Object.assign(result, classesDataSelect.find(i=>i.id===item)?.key),{})"/>
    <Select :classes="{ base: 'm-2 w-[9rem] mb-0 rounded-md' }"
        :label="t('label.tableBorder')"
        :help="t('help.tableBorder')"
        clearable
        multiple
        :max-visible="0"
        :searchable="false"
        :options="borderDataSelect"
        @update:model-value="value => borders = (Array.isArray(value) ? value : []).reduce((result,item)=>Object.assign(result, borderDataSelect.find(i=>i.id===item)?.key),{})"/>
  </div>
  <Separator></Separator>
  <Table
      toolbar
      filter
      grouping="color"
      columns
      pagination
      :data-source="data as any[]"
      :visibleRows="5"
      v-bind="styles">
    <template #toolbar>
      <div class="w-full text-left font-semibold text-lg pl-5"> {{ t("title.toolbar") }}</div>
    </template>
    <template #header>
      <div class="w-full text-left font-semibold text-lg pl-5"> {{ t("title.header") }}</div>
    </template>
    <template #footer>
      <div class="w-full text-left font-semibold text-lg pl-5"> {{ t("title.footer") }}</div>
    </template>
  </Table>
</template>

<style scoped>
.demoTableZone {
  --pattern-fg: color-mix(in oklab, var(--color-theme-500) 30%, transparent);
  background-size: 10px 10px;
  background-image: repeating-linear-gradient(315deg, var(--pattern-fg) 0, var(--pattern-fg) 1px, transparent 0, transparent 50%);
}

:deep(.demoTableZone) {
  --pattern-fg: color-mix(in oklab, var(--color-theme-500) 30%, transparent);
  background-size: 10px 10px;
  background-image: repeating-linear-gradient(315deg, var(--pattern-fg) 0, var(--pattern-fg) 1px, transparent 0, transparent 50%);
}
</style>