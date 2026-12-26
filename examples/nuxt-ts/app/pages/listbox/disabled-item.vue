<script setup lang="ts">
import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/vue"

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Grape", value: "grape" },
]

// Banana is sold out from the start, Grape sells out while it's highlighted
const soldOut = ref(["banana"])

const id = useId()
const service = useMachine(
  listbox.machine,
  computed(() => ({
    id,
    collection: listbox.collection({ items, isItemDisabled: (item) => soldOut.value.includes(item.value) }),
    selectionMode: "multiple" as const,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") soldOut.value = ["banana", "grape"]
    },
  })),
)

const api = computed(() => listbox.connect(service, normalizeProps))
</script>

<template>
  <main class="listbox">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Fruits</label>
      <ul v-bind="api.getContentProps()">
        <li v-for="item in items" :key="item.value" v-bind="api.getItemProps({ item })">
          <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
          <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
        </li>
      </ul>
    </div>
  </main>
</template>
