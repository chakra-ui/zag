<script setup lang="ts">
import { CalendarDate, JapaneseCalendar, toCalendar } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-input.css"

function createCalendar(identifier: string) {
  switch (identifier) {
    case "japanese":
      return new JapaneseCalendar()
    default:
      throw new Error(`Unsupported calendar: ${identifier}`)
  }
}

const service = useMachine(dateInput.machine, {
  id: useId(),
  locale: "en-US-u-ca-japanese",
  createCalendar,
  defaultValue: [toCalendar(new CalendarDate(2019, 6, 1), new JapaneseCalendar())],
})

const api = computed(() => dateInput.connect(service, normalizeProps))
</script>

<template>
  <main class="date-input">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Date</label>

      <div v-bind="api.getControlProps()">
        <div v-bind="api.getSegmentGroupProps()">
          <span v-for="(segment, i) in api.getSegments()" :key="i" v-bind="api.getSegmentProps({ segment })">{{
            segment.text
          }}</span>
        </div>
      </div>

      <input v-bind="api.getHiddenInputProps()" />
    </div>

    <output class="date-output">
      <div>Selected: {{ api.valueAsString.join(", ") || "-" }}</div>
      <div>Era: {{ api.value[0]?.era ?? "-" }}</div>
    </output>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
