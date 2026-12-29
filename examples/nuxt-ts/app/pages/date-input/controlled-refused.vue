<script setup lang="ts">
import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-input.css"

const id = useId()
const value = shallowRef<dateInput.DateValue[]>([dateInput.parse("2025-06-15")])

const service = useMachine(
  dateInput.machine,
  computed<dateInput.Props>(() => ({
    id,
    locale: "en-US",
    value: value.value,
    // The owner refuses December
    onValueChange: (details) => {
      if (details.value[0]?.month !== 12) value.value = details.value
    },
  })),
)

const api = computed(() => dateInput.connect(service, normalizeProps))
</script>

<template>
  <main class="date-input">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Date (not in December)</label>
      <div v-bind="api.getControlProps()">
        <div v-bind="api.getSegmentGroupProps()">
          <span v-for="(segment, i) in api.getSegments()" :key="i" v-bind="api.getSegmentProps({ segment })">{{
            segment.text
          }}</span>
        </div>
      </div>
      <input v-bind="api.getHiddenInputProps()" />
    </div>
    <output class="date-output">Selected: {{ api.valueAsString.join(", ") || "-" }}</output>
  </main>
</template>
