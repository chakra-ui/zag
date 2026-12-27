<script setup lang="ts">
import * as tooltip from "@zag-js/tooltip"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/tooltip.css"

const showTrigger = ref(true)
const changes = ref<string[]>([])

const service = useMachine(tooltip.machine, {
  id: useId(),
  onOpenChange({ open }) {
    changes.value.push(open ? "opened" : "closed")
  },
})

const api = computed(() => tooltip.connect(service, normalizeProps))
</script>

<template>
  <main class="tooltip">
    <div class="root">
      <button v-if="showTrigger" v-bind="api.getTriggerProps()">Hover me</button>
      <button @click="showTrigger = false">Remove trigger</button>
      <output aria-label="Changes">{{ changes.join(", ") }}</output>
      <Teleport v-if="api.open" to="#teleports">
        <div v-bind="api.getPositionerProps()">
          <div class="tooltip-content" v-bind="api.getContentProps()">Tooltip</div>
        </div>
      </Teleport>
    </div>
  </main>
</template>
