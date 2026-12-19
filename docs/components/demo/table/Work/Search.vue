<script setup lang="ts">
  import generateData from "~/components/demo/table/dataForExample"
  import { useI18n } from "vue-i18n"
  import type { TableProps } from "fishtvue/table"
  import { useId, type ObjectDirective } from "vue"

  const { t, locale } = useI18n()
  const hint = useId()
  const count = ref(500)
  const data = generateData(500, "fruits", ["name", "color", "weightGrams"])
  // Table не передаёт attrs во вложенный поисковый input.
  const vSearchHint: ObjectDirective<HTMLElement> = {
    mounted(el) {
      el.querySelector("[data-table-search] input")?.setAttribute("aria-describedby", hint)
    }
  }
  const columns = ref<TableProps["columns"]>([
    { dataField: "name", caption: t("caption.name") },
    { dataField: "color", caption: t("caption.color") },
    { dataField: "weightGrams", caption: t("caption.weightGrams") }
  ])
</script>

<template>
  <div data-table-search-demo class="w-full min-w-0">
    <label class="flex items-center gap-2 text-sm"
      >{{ locale === "ru" ? "Строк" : "Rows" }}
      <select v-model.number="count" class="rounded border bg-transparent p-1">
        <option v-for="n in [100, 101, 500]" :key="n">{{ n }}</option>
      </select>
    </label>
    <p :id="hint" class="my-2 text-sm">{{ t("title.searchHint") }}</p>
    <Table
      :key="count"
      v-search-hint
      searchable
      :visibleRows="5"
      :data-source="data.slice(0, count)"
      :columns="columns" />
  </div>
</template>
