<script setup lang="ts">
  import { computed, onMounted, ref } from "vue"
  import Button from "fishtvue/button"
  import Input from "fishtvue/input"
  import Textarea from "fishtvue/textarea"
  import Switch from "fishtvue/switch"
  import Label from "fishtvue/label"
  import InputLayout from "fishtvue/inputlayout"
  import Badge from "fishtvue/badge"
  import Separator from "fishtvue/separator"
  import Icons from "fishtvue/icons"
  import Loading from "fishtvue/loading"
  import Accordion, { AccordionItem } from "fishtvue/accordion"
  import { openAlert } from "fishtvue/alert"
  import Dialog from "fishtvue/dialog"
  import FixWindow from "fishtvue/fixwindow"
  import Menu, { MenuGroup, MenuItem } from "fishtvue/menu"
  import type { SelectProps } from "fishtvue/select"
  import Select, { SelectGroup, SelectItem } from "fishtvue/select"
  import Pagination from "fishtvue/pagination"
  import Calendar, { type CalendarValue } from "fishtvue/calendar"
  import DatePicker from "fishtvue/date-picker"
  import TimePicker from "fishtvue/time-picker"
  import TextEditor from "fishtvue/texteditor"
  import Form, { FormSection, FormField } from "fishtvue/form"
  import Table, { Column, ColumnGroup } from "fishtvue/table"
  import Split from "fishtvue/split"
  import VirtualScroller from "fishtvue/virtualscroller"

  const props = defineProps({ name: { type: String, required: true } })
  const ready = ref(false)
  const count = ref(0)
  const text = ref("")
  const fruit = ref<SelectProps["modelValue"]>("")
  const city = ref<SelectProps["modelValue"]>("")
  const active = ref(false)
  const visible = ref(true)
  const page = ref(1)
  const date = ref<CalendarValue>(new Date("2024-01-10T12:00:00Z"))
  const values = ref<Record<string, unknown>>({ login: "" })
  const result = computed(() => {
    switch (props.name) {
      case "button":
        return count.value
      case "pagination":
        return page.value
      case "switch":
        return active.value
      case "select":
        return fruit.value
      case "calendar":
      case "date-picker":
        return date.value instanceof Date ? date.value.getUTCDate() : null
      case "time-picker":
        return date.value instanceof Date ? date.value.getUTCHours() : null
      default:
        return text.value
    }
  })
  const rows = [
    { name: "Zoe", age: 30 },
    { name: "Ada", age: 20 }
  ]
  const items = Array.from({ length: 500 }, (_, index) => "Row " + index)
  const panels = [
    { name: "left", size: 50 },
    { name: "right", size: 50 }
  ]
  onMounted(() => {
    ready.value = true
  })
</script>
<template>
  <main :id="ready ? 'ready' : undefined" style="margin: 100px auto; width: 600px; min-height: 200px">
    <slot v-if="name === 'button'" :count="count" :increment="() => count++">
      <Button :disabled="count > 0" v-on="{ click: () => count++ }">Increment</Button>
    </slot>
    <Input v-else-if="name === 'input'" v-model="text" label="City" />
    <Textarea v-else-if="name === 'textarea'" v-model="text" label="Message" />
    <Switch v-else-if="name === 'switch'" v-model="active" label="Enable" />
    <div v-else-if="name === 'label'"><Label for-id="username" label="Username" /><input id="username" /></div>
    <InputLayout v-else-if="name === 'inputlayout'" :value="text" label="Email" invalid message-invalid="Required">
      <template #default="{ id }"><input :id="id" /></template>
    </InputLayout>
    <div v-else-if="name === 'badge'">
      <Badge v-if="visible" close-button v-on="{ close: () => (visible = false) }">Draft</Badge>
    </div>
    <Separator v-else-if="name === 'separator'">OR</Separator>
    <Icons v-else-if="name === 'icons'" type="check" label="Done" />
    <Loading v-else-if="name === 'loading'" type="simple" :size="40" />
    <Accordion v-else-if="name === 'accordion'"><AccordionItem title="Question">Answer</AccordionItem></Accordion>
    <button v-else-if="name === 'alert'" @click="openAlert({ title: 'Saved', type: 'success' })">Notify</button>
    <div v-else-if="name === 'dialog'">
      <button @click="active = true">Show</button><Dialog v-model="active">Details</Dialog>
    </div>
    <button v-else-if="name === 'fixwindow'">
      Hover<FixWindow event-open="hover" event-close="hover">Tooltip</FixWindow>
    </button>
    <Menu v-else-if="name === 'menu'"
      ><MenuGroup title="File"><MenuItem v-on="{ click: () => (text = 'saved') }">Save</MenuItem></MenuGroup></Menu
    >
    <template v-else-if="name === 'select'">
      <Select v-model="fruit" label="Fruit">
        <SelectGroup title="Fruit"><SelectItem value="orange" label="Orange" /></SelectGroup>
      </Select>
      <div id="cities">
        <Select v-model="city" label="City" :options="['Paris', 'Oslo']" />
        <strong>{{ city }}</strong>
      </div>
      <Select label="Empty" :options="[]">
        <template #empty><span id="empty-list">No entries</span></template>
      </Select>
    </template>
    <Pagination v-else-if="name === 'pagination'" v-model="page" :total="100" :page-size="10" />
    <Calendar v-else-if="name === 'calendar'" v-model="date" timezone="UTC" label="Date" />
    <DatePicker v-else-if="name === 'date-picker'" v-model="date" timezone="UTC" />
    <TimePicker
      v-else-if="name === 'time-picker'"
      :model-value="date instanceof Date ? date : null"
      timezone="UTC"
      hour-cycle="24"
      @update:model-value="date = $event" />
    <TextEditor v-else-if="name === 'texteditor'" v-model="text" label="Content" />
    <Form
      v-else-if="name === 'form'"
      v-model:form-fields="values"
      submit-button="Submit"
      v-on="{ submit: () => (text = String(values.login ?? '')) }">
      <FormSection title="User"
        ><FormField name="login" type-component="Input" label="Login" :rules="[{ type: 'required' }]"
      /></FormSection>
    </Form>
    <Table v-else-if="name === 'table'" :data-source="rows" sort searchable toolbar>
      <ColumnGroup caption="Profile"
        ><Column data-field="name" caption="Name" :sortable="true" /><Column data-field="age" caption="Age"
      /></ColumnGroup>
    </Table>
    <div v-else-if="name === 'split'" style="width: 600px; height: 240px">
      <Split :panels="panels" auto-save-name="e2e-layout" orientation="horizontal">
        <template #left><div id="left">Left</div></template><template #right>Right</template>
      </Split>
    </div>
    <VirtualScroller v-else-if="name === 'virtualscroller'" :items="items" :item-size="40" :scroll-height="240">
      <template #item="{ item }"
        ><div style="height: 40px">{{ item }}</div></template
      >
    </VirtualScroller>
    <output>{{ result }}</output>
  </main>
</template>
