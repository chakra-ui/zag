<script setup lang="ts">
import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/vue"

const props = defineProps<{ popup: Document }>()

const collection = select.collection({ items: ["Apple", "Banana", "Cherry"] })

const service = useMachine(select.machine, { id: useId(), collection, getRootNode: () => props.popup })
const api = computed(() => select.connect(service, normalizeProps))
</script>

<template>
  <main>
    <label v-bind="api.getLabelProps()">Fruit</label>
    <button v-bind="api.getTriggerProps()">{{ api.valueAsString || "Pick a fruit" }}</button>
    <div v-bind="api.getPositionerProps()">
      <ul v-bind="api.getContentProps()">
        <li v-for="item in collection.items" :key="item" v-bind="api.getItemProps({ item })">{{ item }}</li>
      </ul>
    </div>
  </main>
</template>
