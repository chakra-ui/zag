<script setup lang="ts">
import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/vue"

const props = defineProps<{ popup: Document }>()

const service = useMachine(menu.machine, { id: useId(), getRootNode: () => props.popup })
const api = computed(() => menu.connect(service, normalizeProps))
</script>

<template>
  <main>
    <button v-bind="api.getTriggerProps()">Actions</button>
    <div v-bind="api.getPositionerProps()">
      <ul v-bind="api.getContentProps()">
        <li v-bind="api.getItemProps({ value: 'edit' })">Edit</li>
        <li v-bind="api.getItemProps({ value: 'copy' })">Copy</li>
      </ul>
    </div>
    <p>Outside</p>
  </main>
</template>
