<script setup lang="ts">
import * as segmentedControl from "@zag-js/segmented-control"
import * as toolbar from "@zag-js/toolbar"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/toolbar.css"
import "@styles/segmented-control.css"

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
]

const service = useMachine(toolbar.machine, { id: useId() })
const api = computed(() => toolbar.connect(service, normalizeProps))

const viewId = useId()
const viewService = useMachine(
  segmentedControl.machine,
  computed(() => ({
    id: viewId,
    toolbar: api.value,
    defaultValue: "board",
  })),
)
const viewApi = computed(() => segmentedControl.connect(viewService, normalizeProps))
</script>

<template>
  <main class="toolbar">
    <div v-bind="api.getRootProps()" aria-label="Project">
      <button v-bind="api.getItemProps({ value: 'filter' })">Filter</button>
      <button v-bind="api.getItemProps({ value: 'sort' })">Sort</button>

      <div v-bind="api.getSeparatorProps()" />

      <div v-bind="viewApi.getRootProps()" aria-label="View">
        <div v-bind="viewApi.getIndicatorProps()" />
        <button
          v-for="view in views"
          :key="view.value"
          v-bind="mergeProps(viewApi.getItemProps({ value: view.value }), api.getItemProps({ value: view.value }))"
        >
          <span v-bind="viewApi.getItemTextProps({ value: view.value })">{{ view.label }}</span>
        </button>
      </div>

      <div v-bind="api.getSeparatorProps()" />

      <button v-bind="api.getItemProps({ value: 'share' })">Share</button>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
