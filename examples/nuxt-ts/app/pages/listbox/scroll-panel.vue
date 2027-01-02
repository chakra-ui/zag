<script setup lang="ts">
import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/vue"

const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

const id = useId()
const service = useMachine(
  listbox.machine,
  computed(() => ({
    id,
    collection: listbox.collection({ items }),
  })),
)

const api = computed(() => listbox.connect(service, normalizeProps))
</script>

<template>
  <main class="listbox">
    <!-- The list grows past the panel, so the panel scrolls instead of the list -->
    <div class="listbox-panel">
      <p>Something above the list</p>
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Items</label>
        <ul v-bind="api.getContentProps()">
          <li v-for="item in items" :key="item.value" v-bind="api.getItemProps({ item })">
            <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
            <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
          </li>
        </ul>
      </div>
    </div>
  </main>
</template>
