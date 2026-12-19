<script setup lang="ts">
import type {TableProps} from "fishtvue/table"
import generateData from "~/components/demo/table/dataForExample";
import {useI18n} from "vue-i18n";
import { useAsyncData } from "#imports";

const {t} = useI18n()
const { data } = useAsyncData("tableStylesWidthAndHeight", () =>
    Promise.resolve(generateData(50, 'fruits', ['name', 'color', 'weightGrams',]))
);
const styles = reactive<TableProps>({})
</script>

<template>
  <div class="flex flex-wrap justify-center">
    <Select :classes="{ control: 'justify-end pr-px', base: 'm-2 w-52' }"
        :label="t('label.width')"
        :help="t('help.width')"
        :options="[300, 400, 500, 600, 700]"
        :searchable="false"
        :model-value="styles.width" @update:model-value="styles.width = typeof $event === 'number' ? $event : undefined"
        clearable>
      <template v-if="styles.width" #after>px</template>
      <template #item="{item}">
        {{item.value}}px
      </template>
    </Select>
    <Select :classes="{ control: 'justify-end pr-px', base: 'm-2 w-52' }"
        :label="t('label.height')"
        :help="t('help.height')"
        :options="[300, 400, 500, 600, 700]"
        :searchable="false"
        :model-value="styles.height" @update:model-value="styles.height = typeof $event === 'number' ? $event : undefined"
        clearable>
      <template v-if="styles.height" #after>px</template>
      <template #item="{item}">
        {{item.value}}px
      </template>
    </Select>
  </div>
  <Separator></Separator>
  <Table
      toolbar
      filter
      grouping="color"
      columns
      :pagination="{visible: true, pageSize: 20}"
      :data-source="data as any[]"
      :visibleRows="5"
      v-bind="styles">
  </Table>
</template>