<script setup lang="ts">
import { CalendarDate } from "@internationalized/date"
import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import { datePickerControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-picker.css"

const controls = useControls(datePickerControls)
const submitted = ref("-")

const service = useMachine(
  datePicker.machine,
  controls.mergeProps<datePicker.Props>({
    id: useId(),
    name: "arrival",
    locale: "en",
    selectionMode: "single",
    inline: true,
    defaultValue: [new CalendarDate(2026, 11, 2)],
  }),
)

const api = computed(() => datePicker.connect(service, normalizeProps))

const onSubmit = (event: Event) => {
  submitted.value = JSON.stringify(serializeForm(event.currentTarget as HTMLFormElement))
}
</script>

<template>
  <main class="date-picker">
    <form @submit.prevent="onSubmit">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Arrival date</label>
        <div v-bind="api.getControlProps()">
          <input v-bind="api.getInputProps()" />
        </div>
        <input v-bind="api.getHiddenInputProps()" />
        <div v-bind="api.getContentProps()">
          <div v-bind="api.getViewControlProps()">
            <button type="button" v-bind="api.getPreviousTriggerProps()">Prev</button>
            <span>{{ api.visibleRangeText.start }}</span>
            <button type="button" v-bind="api.getNextTriggerProps()">Next</button>
          </div>

          <table v-bind="api.getTableProps({ view: 'day' })">
            <thead v-bind="api.getTableHeaderProps({ view: 'day' })">
              <tr v-bind="api.getTableRowProps({ view: 'day' })">
                <th v-for="(day, i) in api.weekDays" :key="i" scope="col" :aria-label="day.long">
                  {{ day.narrow }}
                </th>
              </tr>
            </thead>
            <tbody v-bind="api.getTableBodyProps({ view: 'day' })">
              <tr v-for="(week, i) in api.weeks" :key="i" v-bind="api.getTableRowProps({ view: 'day' })">
                <td v-for="(value, i) in week" :key="i" v-bind="api.getDayTableCellProps({ value })">
                  <div v-bind="api.getDayTableCellTriggerProps({ value })">{{ value.day }}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div style="display: flex; gap: 8px; margin-top: 12px">
        <button type="submit">Book</button>
        <button type="reset">Reset</button>
      </div>
    </form>

    <output class="date-output">Submitted: {{ submitted }}</output>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" :omit="['weeks']" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
