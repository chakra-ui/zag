<script setup lang="ts">
import * as dialog from "@zag-js/dialog"
import * as tooltip from "@zag-js/tooltip"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/dialog.css"
import "@styles/tooltip.css"

const open = ref(false)
const keepOpen = ref(false)
const showTrigger = ref(true)
const changes = ref<string[]>([])

const dialogService = useMachine(dialog.machine, { id: useId() })
const tooltipService = useMachine(tooltip.machine, {
  id: useId(),
  get open() {
    return open.value
  },
  onOpenChange(details) {
    changes.value.push(details.open ? "opened" : "closed")
    open.value = details.open || keepOpen.value
  },
})

const dialogApi = computed(() => dialog.connect(dialogService, normalizeProps))
const tooltipApi = computed(() => tooltip.connect(tooltipService, normalizeProps))
</script>

<template>
  <main class="tooltip">
    <button v-bind="dialogApi.getTriggerProps()">Open dialog</button>
    <Teleport v-if="dialogApi.open" to="#teleports">
      <div v-bind="dialogApi.getBackdropProps()" />
      <div v-bind="dialogApi.getPositionerProps()">
        <div v-bind="dialogApi.getContentProps()">
          <h2 v-bind="dialogApi.getTitleProps()">Edit profile</h2>
          <label>
            <input v-model="keepOpen" type="checkbox" />
            Keep open
          </label>
          <button v-if="showTrigger" v-bind="tooltipApi.getTriggerProps()">Hover me</button>
          <button @click="showTrigger = false">Remove trigger</button>
          <output aria-label="Changes">{{ changes.join(", ") }}</output>
        </div>
      </div>
    </Teleport>
    <Teleport v-if="tooltipApi.open" to="#teleports">
      <div v-bind="tooltipApi.getPositionerProps()">
        <div class="tooltip-content" v-bind="tooltipApi.getContentProps()">Tooltip</div>
      </div>
    </Teleport>
  </main>
</template>
