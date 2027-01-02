<script setup lang="ts">
import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/listbox.css"

const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

const collection = listbox.collection({ items })

const service = useMachine(listbox.machine, {
  collection,
  id: useId(),
})

const api = computed(() => listbox.connect(service, normalizeProps))
</script>

<template>
  <main class="listbox">
    <!-- The list grows past the panel, so the panel scrolls instead of the list -->
    <div class="listbox-panel">
      <p>Something above the list</p>
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Items</label>
        <div v-bind="api.getContentProps()">
          <ul v-bind="api.getListProps()">
            <li v-for="item in items" :key="item.value" v-bind="api.getItemProps({ item })">
              <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
              <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </main>
</template>
