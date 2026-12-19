<script setup lang="ts">
import {openAlert} from "#fishtvue/alert"
import type {MenuProps} from "#fishtvue/menu"
import {groupHorizontal} from "~/components/demo/menu/dataForExamples";
const {t} = useI18n()
const styles = reactive<MenuProps>({})
</script>

<template>
  <div class="flex flex-wrap justify-center">
    <Select :classes="{ control: 'justify-end pr-px', base: 'm-2 w-52' }"
        :label="t('label.width')"
        :help="t('help.width')"
        :options="[200, 300, 400, 500, 600, 700]"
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
        :options="[100, 200, 300, 400]"
        :searchable="false"
        :model-value="styles.height" @update:model-value="styles.height = typeof $event === 'number' ? $event : undefined"
        clearable>
      <template v-if="styles.height" #after>px</template>
      <template #item="{item}">
        {{item.value}}px
      </template>
    </Select>
  </div>
  <Menu
      :title="t('title.myAccount')"
      :groups="groupHorizontal(t)"
      :separator="{gradient:[10,50], icon: 'gala:add'}"
      v-bind="{
        width: styles.width,
        height: styles.height,
      }"
      @item-click="(_:any, item:any) => openAlert({title: item.title, displayTime: 2000})"/>
</template>