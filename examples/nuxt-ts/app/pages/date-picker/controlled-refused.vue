<script setup lang="ts">
import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-picker.css"

const id = useId()
const value = shallowRef<datePicker.DateValue[]>([])

const service = useMachine(
  datePicker.machine,
  computed<datePicker.Props>(() => ({
    id,
    locale: "en-US",
    value: value.value,
    // The owner refuses dates before 2025, and clearing
    onValueChange: (details) => {
      if (details.value[0]?.year >= 2025) value.value = details.value
    },
  })),
)

const api = computed(() => datePicker.connect(service, normalizeProps))
</script>

<template>
  <main class="date-picker">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Start date (2025 or later)</label>
      <div v-bind="api.getControlProps()">
        <input v-bind="api.getInputProps()" />
      </div>
    </div>
    <output class="date-output">Selected: {{ api.valueAsString.join(", ") || "-" }}</output>
  </main>
</template>
