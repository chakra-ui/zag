<script lang="ts" setup>
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/dialog.css"

const fields = Array.from({ length: 20 }, (_, index) => `Field ${index + 1}`)

const service = useMachine(dialog.machine, { id: useId() })
const api = computed(() => dialog.connect(service, normalizeProps))
</script>

<template>
  <main>
    <button v-bind="api.getTriggerProps()">Edit profile</button>
    <Teleport v-if="api.open" to="#teleports">
      <div v-bind="api.getBackdropProps()" />
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()" style="overflow: auto; max-height: 320px">
          <h2 v-bind="api.getTitleProps()">Edit profile</h2>
          <button v-bind="api.getCloseTriggerProps()">Close</button>
          <p v-for="field in fields" :key="field">
            <label>{{ field }} <input /></label>
          </p>
        </div>
      </div>
    </Teleport>
  </main>
</template>
