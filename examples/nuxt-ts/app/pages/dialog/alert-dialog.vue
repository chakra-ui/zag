<script setup lang="ts">
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/dialog.css"

const service = useMachine(dialog.machine, { id: useId(), role: "alertdialog" })
const api = computed(() => dialog.connect(service, normalizeProps))
</script>

<template>
  <main>
    <button v-bind="api.getTriggerProps()">Delete project</button>
    <Teleport v-if="api.open" to="body">
      <div v-bind="api.getBackdropProps()" />
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()">
          <h2 v-bind="api.getTitleProps()">Delete project?</h2>
          <p v-bind="api.getDescriptionProps()">This removes the project and its files. You can't undo it.</p>
          <button @click="api.setOpen(false)">Delete</button>
          <button v-bind="api.getCloseTriggerProps()" style="position: static; width: auto">Cancel</button>
        </div>
      </div>
    </Teleport>
  </main>
</template>
