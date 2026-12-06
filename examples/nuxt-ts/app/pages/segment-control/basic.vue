<script setup lang="ts">
import * as segmentedControl from "@zag-js/segmented-control"
import { segmentControls, radioData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/segmented-control.css"

const controls = useControls(segmentControls)

const service = useMachine(
  segmentedControl.machine,
  controls.mergeProps<segmentedControl.Props>({
    id: useId(),
    name: "fruit",
    orientation: "horizontal",
  }),
)

const api = computed(() => segmentedControl.connect(service, normalizeProps))
</script>

<template>
  <main class="segmented-control">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getIndicatorProps()" />

      <button
        v-for="opt in radioData"
        :key="opt.id"
        :data-testid="`radio-${opt.id}`"
        v-bind="api.getItemProps({ value: opt.id })"
      >
        <span :data-testid="`label-${opt.id}`" v-bind="api.getItemTextProps({ value: opt.id })">
          {{ opt.label }}
        </span>
      </button>
      <input v-bind="api.getHiddenInputProps()" />
    </div>

    <button @click="api.clearValue">reset</button>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
