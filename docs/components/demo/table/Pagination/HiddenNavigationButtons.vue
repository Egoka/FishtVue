<script setup lang="ts">
  import generateData from "~/components/demo/table/dataForExample"
  import { useAsyncData } from "#imports"

  const { data } = useAsyncData("tablePaginationHiddenNavigationButtons", () =>
    Promise.resolve(
      generateData(500, "fruits", ["name", "color", "weightGrams", "isTropical", "originCountry", "pricePerKg"])
    )
  )
</script>

<template>
  <Table
    :visibleRows="5"
    :data-source="data as any[]"
    :pagination="{
      visible: true,
      navigationButtons: true
    }">
  </Table>
</template>
