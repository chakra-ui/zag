<script setup lang="ts">
import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/menu.css"

const props = defineProps<{ popup: Document }>()

const service = useMachine(menu.machine, { id: useId(), getRootNode: () => props.popup })
const api = computed(() => menu.connect(service, normalizeProps))
</script>

<template>
  <main>
    <button v-bind="api.getTriggerProps()">Actions</button>
    <div v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <ul v-bind="api.getListProps()">
          <li v-bind="api.getItemProps({ value: 'edit' })">Edit</li>
          <li v-bind="api.getItemProps({ value: 'copy' })">Copy</li>
        </ul>
      </div>
    </div>
    <p>Outside</p>
  </main>
</template>
