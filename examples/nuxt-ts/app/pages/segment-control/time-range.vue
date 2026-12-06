<script setup lang="ts">
import * as segmentedControl from "@zag-js/segmented-control"
import { timeRanges } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { useId } from "vue"
import "@styles/segmented-control.css"

const id = useId()
const value = ref("week")

const service = useMachine(
  segmentedControl.machine,
  computed<segmentedControl.Props>(() => ({
    id,
    name: "range",
    orientation: "horizontal",
    value: value.value,
    onValueChange: (details) => {
      if (details.value) value.value = details.value
    },
  })),
)

const api = computed(() => segmentedControl.connect(service, normalizeProps))
const range = computed(() => timeRanges.find((r) => r.id === value.value)!)
const max = computed(() => Math.max(...range.value.bars))
</script>

<template>
  <main>
    <div class="segmented-control time-range">
      <p class="hint">Switch the range to redraw the chart, or jump to Year with the button.</p>
      <div v-bind="api.getRootProps()">
        <span v-bind="api.getLabelProps()">Time range</span>
        <div v-bind="api.getIndicatorProps()" />
        <button v-for="opt in timeRanges" :key="opt.id" v-bind="api.getItemProps({ value: opt.id })">
          <span v-bind="api.getItemTextProps({ value: opt.id })">{{ opt.label }}</span>
        </button>
        <input v-bind="api.getHiddenInputProps()" />
      </div>
      <div class="chart">
        <div v-for="(bar, i) in range.bars" :key="i" class="bar" :style="{ height: `${(bar / max) * 100}%` }" />
      </div>
      <p class="caption" role="status">{{ range.caption }}</p>
      <div class="actions">
        <button type="button" @click="value = 'year'">Jump to Year</button>
      </div>
    </div>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
