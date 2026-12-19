<script setup lang="ts">
  import { ref } from "vue"
  import Calendar from "fishtvue/calendar"
  import DatePicker from "fishtvue/date-picker"
  import TimePicker from "fishtvue/time-picker"
  import type { CalendarAttribute, CalendarValue } from "fishtvue/calendar"

  const today = new Date()
  const date = ref<CalendarValue>(today)
  const range = ref<CalendarValue>(null)
  const days = ref<CalendarValue>([])
  const time = ref<CalendarValue>(new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 15))
  const appointment = ref<CalendarValue>(null)
  const attributes: CalendarAttribute[] = [
    { dates: today, dot: { color: "green" }, popover: { label: "Today" } },
    { dates: { repeat: { weekdays: [6, 7] } }, content: { color: "red" } }
  ]
</script>
<template>
  <section
    id="calendar"
    class="col-span-full min-w-0 scroll-mt-24 rounded-xl border border-stone-200 p-4 sm:p-6 dark:border-stone-800">
    <h3 class="font-semibold text-lg text-stone-900 dark:text-stone-100">Calendar</h3>
    <p class="mb-5 text-sm text-stone-600 dark:text-stone-400">
      Event and Time share their values with the inline pickers.
    </p>
    <div class="grid min-w-0 gap-6 lg:grid-cols-2">
      <div class="grid grid-cols-1 min-w-0 content-start gap-5">
        <Calendar label="Event" v-model="date" clearable />
        <Calendar label="Date range" v-model="range" selection="range" format="DD.MM.YYYY" :columns="2" clearable />
        <Calendar label="Multiple dates" v-model="days" selection="multiple" :max-selected="10" clearable />
        <Calendar
          label="Appointment"
          v-model="appointment"
          type="datetime"
          hour-cycle="24"
          :time-rules="{ minutes: { interval: 15 } }"
          clearable />
        <Calendar label="Time" type="time" v-model="time" hour-cycle="24" />
      </div>
      <div class="grid min-w-0 justify-items-center gap-2">
        <h4 class="text-sm font-semibold">DatePicker</h4>
        <DatePicker v-model="date" :attributes="attributes" iso-week-numbers week-number-position="left-outside" />
        <h4 class="mt-2 text-sm font-semibold">TimePicker</h4>
        <TimePicker
          :model-value="time instanceof Date ? time : null"
          hour-cycle="12"
          @update:model-value="time = $event" />
      </div>
    </div>
  </section>
</template>
