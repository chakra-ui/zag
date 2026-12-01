<script setup lang="ts">
import * as popover from "@zag-js/popover"
import { popoverControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/popover.css"

// Both panels mount in their own portal after the popover opens
const controls = useControls(popoverControls)
const panel = ref(false)
const pinnedPanel = ref(false)
const pinnedId = useId()

const service = useMachine(
  popover.machine,
  controls.mergeProps<popover.Props>({
    id: useId(),
    persistentElements: [() => document.getElementById(pinnedId)],
  }),
)

const api = computed(() => popover.connect(service, normalizeProps))

const panelStyle = {
  position: "fixed",
  right: "16px",
  padding: "12px",
  border: "1px solid",
  background: "white",
} as const
</script>

<template>
  <main class="popover">
    <div data-part="root">
      <button v-bind="api.getTriggerProps()">Click me</button>

      <Teleport to="#teleports">
        <div v-bind="api.getPositionerProps()">
          <Presence class="popover-content" v-bind="api.getContentProps()">
            <div v-bind="api.getTitleProps()">Late portals</div>
            <div data-part="body">
              <button @click="panel = true">Show panel</button>
              <button @click="pinnedPanel = true">Show pinned panel</button>
            </div>
          </Presence>
        </div>
      </Teleport>

      <Teleport v-if="panel" to="body">
        <div role="region" aria-label="Panel" :style="{ ...panelStyle, top: '16px' }">
          <p>Clicking here closes the popover</p>
          <button @click="panel = false">Hide panel</button>
        </div>
      </Teleport>

      <Teleport v-if="pinnedPanel" to="body">
        <div :id="pinnedId" role="region" aria-label="Pinned panel" :style="{ ...panelStyle, top: '120px' }">
          <p>A persistent element: clicking here keeps the popover open</p>
          <button @click="pinnedPanel = false">Hide pinned panel</button>
        </div>
      </Teleport>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
