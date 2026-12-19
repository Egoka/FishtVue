<script setup lang="ts">
import type {TableProps} from "fishtvue/table"
import generateData from "~/components/demo/table/dataForExample";
import {useI18n} from "vue-i18n";
import { useAsyncData } from "#imports";

const {t} = useI18n()
const { data } = useAsyncData("tableStylesRadiusAndHeight", () =>
    Promise.resolve(generateData(50, 'fruits', ['name', 'color', 'weightGrams',]))
);
const styles = reactive<TableProps>({})
</script>
<template>
  <div class="flex flex-wrap justify-center">
    <Select :classes="{ control: 'justify-end pr-px', base: 'm-2 w-52' }"
        :label="t('label.borderRadiusPx')"
        :help="t('help.borderRadiusPx')"
        :options="[0, 1, 5, 10, 15, 20, 30, 50]"
        :searchable="false"
        :model-value="styles.borderRadius" @update:model-value="styles.borderRadius = typeof $event === 'number' ? $event : undefined"
        clearable>
      <template v-if="styles.borderRadius" #after>px</template>
      <template #item="{item}">
        {{item.value}}px
      </template>
    </Select>
    <Select :classes="{ control: 'justify-end pr-px', base: 'm-2 w-52' }"
        :label="t('label.heightCell')"
        :help="t('help.heightCell')"
        :options="[ 20, 30, 40, 50, 60]"
        :searchable="false"
        :model-value="styles.cellHeight" @update:model-value="styles.cellHeight = typeof $event === 'number' ? $event : undefined"
        clearable>
      <template v-if="styles.cellHeight" #after>px</template>
      <template #item="{item}">
        {{item.value}}px
      </template>
    </Select>
  </div>
  <Separator></Separator>
  <Table
      filter
      columns
      :data-source="data as any[]"
      :visibleRows="5"
      v-bind="styles">
  </Table>
</template>