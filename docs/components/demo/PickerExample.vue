<script setup lang="ts">
  import { useI18n } from "vue-i18n"
  import type { CalendarAttribute, CalendarRange, CalendarValue, CalendarView } from "fishtvue/date-picker"

  const props = defineProps<{
    example:
      | "date"
      | "period"
      | "multiple"
      | "appointment"
      | "field"
      | "grid"
      | "markers"
      | "workdays"
      | "datetime"
      | "clock"
      | "shift"
      | "precision"
      | "rules"
  }>()
  const { locale } = useI18n()
  const ru = computed(() => locale.value === "ru")
  const day = "2027-03-10"
  const at = (hours: string) => new Date(day + "T" + hours + "Z")
  const value = ref<CalendarValue>(
    props.example === "multiple" ? [] : ["grid", "datetime", "appointment"].includes(props.example) ? at("09:30") : null
  )
  const time = ref<Date | CalendarRange | null>(
    props.example === "shift"
      ? { start: at("09:00"), end: at("17:30") }
      : at(props.example === "rules" ? "09:07" : "09:30")
  )
  const isClock = ["clock", "shift", "precision", "rules"].includes(props.example)
  const preview = ref<CalendarRange | null>(null)
  const page = ref(at("00:00"))
  const view = ref<CalendarView>("month")
  const week = ref<number>()
  const zone = ref("UTC")
  const precision = ref<"hour" | "minute" | "second" | "millisecond">("second")
  const invalid = ref(false)
  const quarterHour = { minutes: { interval: 15 } }
  const markers = computed<CalendarAttribute[]>(() => [
    {
      key: "meeting",
      dates: { repeat: { weekdays: [1] } },
      dot: { color: "green" },
      popover: { label: ru.value ? "Встреча команды" : "Team meeting" }
    },
    {
      key: "release",
      dates: { repeat: { ordinalWeekdays: [[-1, 5]] } },
      bar: { color: "red" },
      popover: { label: ru.value ? "Релиз" : "Release" }
    },
    {
      key: "review",
      dates: { start: "2027-03-10", end: "2027-03-12" },
      highlight: { color: "blue", fill: "light", end: { fill: "outline" } }
    }
  ])
</script>

<template>
  <div :data-example="example" class="not-prose flex w-full min-w-0 flex-col items-center gap-3 text-sm">
    <div
      v-if="['date', 'period', 'multiple', 'appointment', 'field'].includes(example)"
      class="grid w-full max-w-sm grid-cols-1 pt-2">
      <Calendar
        v-if="example === 'date'"
        v-model="value"
        :locale="locale"
        timezone="UTC"
        clearable
        :label="ru ? 'Дата встречи' : 'Meeting date'" />
      <Calendar
        v-else-if="example === 'period'"
        v-model="value"
        :locale="locale"
        timezone="UTC"
        selection="range"
        format="DD.MM.YYYY"
        :columns="2"
        clearable
        :label="ru ? 'Период поездки' : 'Travel dates'"
        @range-preview="preview = $event" />
      <Calendar
        v-else-if="example === 'multiple'"
        v-model="value"
        :locale="locale"
        timezone="UTC"
        selection="multiple"
        :max-selected="3"
        clearable
        :label="ru ? 'Дни занятий' : 'Class dates'" />
      <Calendar
        v-else-if="example === 'appointment'"
        v-model="value"
        :locale="locale"
        type="datetime"
        timezone="UTC"
        hour-cycle="24"
        format="DD.MM.YYYY HH:mm"
        :time-rules="quarterHour"
        :label="ru ? 'Запись (UTC)' : 'Appointment (UTC)'" />
      <template v-else>
        <Calendar
          v-model="value"
          v-model:invalid="invalid"
          :locale="locale"
          timezone="UTC"
          required
          :close-on-select="false"
          :label="ru ? 'Срок сдачи' : 'Due date'"
          :message-invalid="ru ? 'Выберите дату' : 'Choose a date'">
          <template #value="{ text }">{{ text || (ru ? "Срок не задан" : "No deadline") }}</template>
          <template #footer="{ today }">
            <button type="button" class="underline" @click="today">
              {{ ru ? "Перейти к сегодня" : "Go to today" }}
            </button>
          </template>
        </Calendar>
        <button type="button" class="mt-3 justify-self-start underline" @click="invalid = !value">
          {{ ru ? "Проверить дату" : "Validate date" }}
        </button>
      </template>
    </div>

    <template v-else-if="example === 'grid'">
      <label
        >{{ ru ? "Вид" : "View" }}
        <select v-model="view" class="ms-2 rounded-md border border-neutral-400 bg-transparent p-1">
          <option value="month">{{ ru ? "Месяц" : "Month" }}</option>
          <option value="week">{{ ru ? "Неделя" : "Week" }}</option>
          <option value="day">{{ ru ? "День" : "Day" }}</option>
        </select>
      </label>
      <DatePicker
        v-model="value"
        v-model:page="page"
        v-model:view="view"
        :locale="locale"
        timezone="UTC"
        iso-week-numbers
        :first-day-of-week="1"
        day-context="day"
        @week-click="week = $event[0]?.weekNumber">
        <template #footer="{ today, clear }">
          <div class="flex justify-between gap-3 px-3 pb-2">
            <button type="button" class="underline" @click="today">{{ ru ? "К сегодня" : "Go to today" }}</button>
            <button type="button" class="underline" @click="clear">{{ ru ? "Очистить" : "Clear" }}</button>
          </div>
        </template>
      </DatePicker>
      <span
        >page · {{ page.toISOString().slice(0, 10) }}
        <template v-if="week"> · {{ ru ? "Неделя" : "Week" }} {{ week }}</template></span
      >
    </template>
    <DatePicker
      v-else-if="example === 'markers'"
      v-model="value"
      :locale="locale"
      timezone="UTC"
      :page="day"
      :attributes="markers">
      <template #day="{ day: cell, attributes }">
        <strong v-if="attributes.length">{{ cell.day }}</strong
        ><span v-else>{{ cell.day }}</span>
      </template>
    </DatePicker>
    <DatePicker
      v-else-if="example === 'workdays'"
      v-model="value"
      :locale="locale"
      timezone="UTC"
      selection="range"
      min-date="2027-03-01"
      max-date="2027-04-30"
      :page="day"
      :columns="2"
      :disabled-dates="[{ repeat: { weekdays: [6, 7] } }, '2027-03-17']"
      :selection-attribute="{ highlight: { color: 'green' } }"
      :preview-attribute="{ highlight: { color: 'blue', fill: 'light' } }"
      @range-preview="preview = $event" />
    <DatePicker
      v-else-if="example === 'datetime'"
      v-model="value"
      :locale="locale"
      type="datetime"
      timezone="UTC"
      hour-cycle="24"
      :time-rules="quarterHour" />

    <TimePicker
      v-else-if="example === 'clock'"
      v-model="time"
      :locale="locale"
      timezone="UTC"
      hour-cycle="12"
      :time-rules="quarterHour">
      <template #footer="{ now, clear }">
        <div class="flex justify-center gap-5">
          <button type="button" class="underline" @click="now">{{ ru ? "Сейчас" : "Now" }}</button>
          <button type="button" class="underline" @click="clear">{{ ru ? "Очистить" : "Clear" }}</button>
        </div>
      </template>
    </TimePicker>
    <TimePicker
      v-else-if="example === 'shift'"
      v-model="time"
      :locale="locale"
      timezone="UTC"
      selection="range"
      hour-cycle="24"
      :time-rules="[
        { hours: { min: 8, max: 12 }, minutes: [0, 30] },
        { hours: [16, 17, 18], minutes: [0, 30] }
      ]">
      <template #timeHeader="{ index }">{{ index ? (ru ? "Конец" : "End") : ru ? "Начало" : "Start" }} (UTC)</template>
    </TimePicker>
    <template v-else-if="example === 'precision'">
      <div class="flex flex-wrap justify-center gap-3">
        <label v-for="name in ['precision', 'timezone']" :key="name"
          >{{ name }}
          <select
            v-if="name === 'precision'"
            v-model="precision"
            class="rounded-md border border-neutral-400 bg-transparent p-1">
            <option v-for="unit in ['hour', 'minute', 'second', 'millisecond']" :key="unit">{{ unit }}</option>
          </select>
          <select v-else v-model="zone" class="rounded-md border border-neutral-400 bg-transparent p-1">
            <option v-for="z in ['UTC', 'Europe/Moscow', 'America/New_York', 'Asia/Tokyo']" :key="z">{{ z }}</option>
          </select>
        </label>
      </div>
      <TimePicker
        v-model="time"
        :locale="locale"
        :timezone="zone"
        hour-cycle="24"
        :precision="precision"
        :time-rules="{ milliseconds: { interval: 100 } }" />
    </template>
    <template v-else>
      <TimePicker v-model="time" :locale="locale" timezone="UTC" hour-cycle="24" :time-rules="quarterHour" />
      <button type="button" class="underline" @click="time = at('09:07')">
        {{ ru ? "Вернуть 09:07" : "Restore 09:07" }}
      </button>
    </template>
    <div class="w-full min-w-0 text-center text-xs text-neutral-600 dark:text-neutral-300">
      <div v-if="preview" class="break-words">
        range-preview · {{ preview.start.toISOString().slice(0, 10) }} → {{ preview.end.toISOString().slice(0, 10) }}
      </div>
      <output class="block break-all font-mono">v-model · {{ JSON.stringify(isClock ? time : value) }}</output>
    </div>
  </div>
</template>
