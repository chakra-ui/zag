<script setup lang="ts">
import * as tour from "@zag-js/tour"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { X } from "lucide-vue-next"
import "@styles/tour.css"

const nav: tour.StepAction[] = [
  { label: "Previous", action: "previous" },
  { label: "Next", action: "next" },
]

const steps: tour.StepDetails[] = [
  {
    id: "default",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#default-target"),
    title: "Default",
    description: "No positioning: 10px from the target.",
    actions: [{ label: "Next", action: "next" }],
  },
  {
    id: "offset",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#offset-target"),
    title: "Offset",
    description: "positioning: { offset: { mainAxis: 40 } }",
    positioning: { offset: { mainAxis: 40 } },
    actions: nav,
  },
  {
    id: "boundary",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#boundary-target"),
    title: "Boundary",
    description: "positioning: { boundary: container, overflowPadding: 16 }",
    positioning: {
      boundary: () => document.querySelector<HTMLElement>("#boundary")!,
      overflowPadding: 16,
    },
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Done", action: "dismiss" },
    ],
  },
]

const service = useMachine(tour.machine, {
  id: useId(),
  steps,
})

const api = computed(() => tour.connect(service, normalizeProps))
</script>

<template>
  <main class="tour">
    <div>
      <button @click="api.start()">Start Tour</button>
      <div class="positioning__container">
        <button id="default-target">Default</button>
        <button id="offset-target">Offset</button>
        <div id="boundary" class="tour__boundary">
          <button id="boundary-target">Boundary</button>
        </div>
      </div>
    </div>

    <Teleport v-if="api.step && api.open" to="#teleports">
      <div v-if="api.step.backdrop" v-bind="api.getBackdropProps()" />
      <div v-bind="api.getSpotlightProps()" />
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()">
          <div v-if="api.step.arrow" v-bind="api.getArrowProps()">
            <div v-bind="api.getArrowTipProps()" />
          </div>

          <p v-bind="api.getTitleProps()">{{ api.step.title }}</p>
          <div v-bind="api.getDescriptionProps()">{{ api.step.description }}</div>
          <div v-bind="api.getProgressTextProps()">{{ api.getProgressText() }}</div>

          <div v-if="api.step.actions" class="tour button__group">
            <button
              v-for="action in api.step.actions"
              :key="action.label"
              v-bind="api.getActionTriggerProps({ action })"
            >
              {{ action.label }}
            </button>
          </div>

          <button v-bind="api.getCloseTriggerProps()">
            <X />
          </button>
        </div>
      </div>
    </Teleport>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" :omit="['steps']" />
  </Toolbar>
</template>
