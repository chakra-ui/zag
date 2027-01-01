<script setup lang="ts">
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/dialog.css"

const props = defineProps<{ popup: Document }>()

const service = useMachine(dialog.machine, { id: useId(), getRootNode: () => props.popup })
const api = computed(() => dialog.connect(service, normalizeProps))
</script>

<template>
  <main>
    <button v-bind="api.getTriggerProps()">Open dialog</button>
    <div v-if="api.open" v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <h2 v-bind="api.getTitleProps()">Edit profile</h2>
        <input aria-label="Name" />
        <button v-bind="api.getCloseTriggerProps()">Close</button>
      </div>
    </div>
  </main>
</template>
