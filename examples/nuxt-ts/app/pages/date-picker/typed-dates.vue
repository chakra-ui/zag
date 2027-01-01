<script setup lang="ts">
import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import * as field from "@zag-js/field"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-picker.css"
import "@styles/field.css"

const min = datePicker.parse("2026-11-02")
const max = datePicker.parse("2026-12-18")

const arrivalService = useMachine(datePicker.machine, {
  id: useId(),
  name: "arrival",
  locale: "en-US",
  min,
  max,
  unavailable: { weekday: [0, 6] },
})
const arrival = computed(() => datePicker.connect(arrivalService, normalizeProps))

const stayService = useMachine(datePicker.machine, {
  id: useId(),
  locale: "en-US",
  selectionMode: "range",
  min,
  max,
})
const stay = computed(() => datePicker.connect(stayService, normalizeProps))

const fieldService = useMachine(field.machine, { id: useId(), validationMode: "onBlur" })
const fieldApi = computed(() => field.connect(fieldService, normalizeProps))

const dinnerId = useId()
const dinnerService = useMachine(
  datePicker.machine,
  computed(() => ({
    id: dinnerId,
    name: "dinner",
    locale: "en-US",
    min,
    max,
    field: fieldApi.value,
  })),
)
const dinner = computed(() => datePicker.connect(dinnerService, normalizeProps))

const submitted = ref("-")
const onSubmit = (event: Event) => {
  submitted.value = JSON.stringify(serializeForm(event.currentTarget as HTMLFormElement))
}
</script>

<template>
  <main class="date-picker">
    <form @submit.prevent="onSubmit">
      <div v-bind="arrival.getRootProps()">
        <label v-bind="arrival.getLabelProps()">Arrival</label>
        <div v-bind="arrival.getControlProps()">
          <input v-bind="arrival.getInputProps()" aria-describedby="arrival-hint arrival-error" />
          <button type="button" v-bind="arrival.getTriggerProps()">🗓</button>
        </div>
        <input v-bind="arrival.getHiddenInputProps()" />
        <p id="arrival-hint">Weekdays only, as {{ arrival.getFormatHint() }}</p>
        <p id="arrival-error">{{ arrival.getInputError() }}</p>
        <DatePickerCalendar :api="arrival" />
      </div>

      <div v-bind="stay.getRootProps()">
        <label v-bind="stay.getLabelProps({ index: 0 })">Check-in</label>
        <label v-bind="stay.getLabelProps({ index: 1 })">Check-out</label>
        <div v-bind="stay.getControlProps()">
          <input v-bind="stay.getInputProps({ index: 0 })" aria-describedby="check-in-error" />
          <input v-bind="stay.getInputProps({ index: 1 })" aria-describedby="check-out-error" />
          <button type="button" v-bind="stay.getTriggerProps()">🗓</button>
        </div>
        <input v-bind="stay.getHiddenInputProps({ index: 0, name: 'checkIn' })" />
        <input v-bind="stay.getHiddenInputProps({ index: 1, name: 'checkOut' })" />
        <p id="check-in-error">{{ stay.getInputError({ index: 0 }) }}</p>
        <p id="check-out-error">{{ stay.getInputError({ index: 1 }) }}</p>
        <DatePickerCalendar :api="stay" />
      </div>

      <div v-bind="fieldApi.getRootProps()">
        <label v-bind="fieldApi.getLabelProps()">Dinner</label>
        <div v-bind="dinner.getRootProps()">
          <div v-bind="dinner.getControlProps()">
            <input v-bind="dinner.getInputProps()" />
            <button type="button" v-bind="dinner.getTriggerProps()">🗓</button>
          </div>
          <input v-bind="dinner.getHiddenInputProps()" />
        </div>
        <span v-bind="fieldApi.getHelperTextProps()">{{ dinner.getFormatHint() }}</span>
        <span v-bind="fieldApi.getErrorTextProps()">{{ fieldApi.errors[0] }}</span>
        <DatePickerCalendar :api="dinner" />
      </div>

      <button type="submit">Book</button>
      <button type="reset">Reset</button>
    </form>
    <output class="date-output">Submitted: {{ submitted }}</output>
  </main>
</template>
