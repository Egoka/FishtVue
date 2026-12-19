<script setup lang="ts">
  import generateData from "~/components/demo/table/dataForExample"
  import { dataSelectMode } from "~/components/demo/configOptions"
  import { useI18n } from "vue-i18n"
  import type { TableProps } from "fishtvue/table"
  import { useAsyncData } from "#imports"

  const { t } = useI18n()
  const sizePage = ref(20)
  const { data } = useAsyncData("tablePaginationSizePage", () =>
    Promise.resolve(
      generateData(500, "fruits", ["name", "color", "weightGrams", "isTropical", "originCountry", "pricePerKg"])
    )
  )
</script>

<template>
  <Input
    type="number"
    :label="t('label.sizePage')"
    :help="t('help.sizePage')"
    :model-value="sizePage"
    @update:model-value="sizePage = Number($event) || 1" />
  <Separator></Separator>
  <Table
    :visibleRows="5"
    :data-source="data as any[]"
    :pagination="{
      visible: true,
      pageSize: +sizePage
    }">
  </Table>
</template>
