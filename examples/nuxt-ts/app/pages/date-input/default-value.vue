<script setup lang="ts">
import { CalendarDate } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { serializeForm } from "@zag-js/dom-query/form"
import { dateInputControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/date-input.css"

const controls = useControls(dateInputControls)
const submitted = ref("-")

const service = useMachine(
  dateInput.machine,
  controls.mergeProps<dateInput.Props>({
    id: useId(),
    name: "arrival",
    defaultValue: [new CalendarDate(2026, 11, 2)],
  }),
)

const api = computed(() => dateInput.connect(service, normalizeProps))

const onSubmit = (event: Event) => {
  submitted.value = JSON.stringify(serializeForm(event.currentTarget as HTMLFormElement))
}
</script>

<template>
  <main class="date-input">
    <form class="date-input-form" @submit.prevent="onSubmit">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Arrival date</label>

        <div v-bind="api.getControlProps()">
          <div v-bind="api.getSegmentGroupProps()">
            <span v-for="(segment, i) in api.getSegments()" :key="i" v-bind="api.getSegmentProps({ segment })">{{
              segment.text
            }}</span>
          </div>
        </div>

        <input v-bind="api.getHiddenInputProps()" />
      </div>
      <button type="submit">Book</button>
      <button type="reset">Reset</button>
    </form>

    <output class="date-output">Submitted: {{ submitted }}</output>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
