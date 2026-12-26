<script setup lang="ts">
import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/combobox.css"

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Grape", value: "grape" },
  { label: "Mango", value: "mango" },
]

// Banana is sold out from the start, Grape sells out while it's highlighted
const soldOut = ref(["banana"])
const submitCount = ref(0)

const id = useId()
const service = useMachine(
  combobox.machine,
  computed(() => ({
    id,
    collection: combobox.collection({ items, isItemDisabled: (item) => soldOut.value.includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") soldOut.value = ["banana", "grape"]
    },
  })),
)

const api = computed(() => combobox.connect(service, normalizeProps))
</script>

<template>
  <main class="combobox">
    <form @submit.prevent="submitCount++">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Fruits</label>
        <div v-bind="api.getControlProps()">
          <input v-bind="api.getInputProps()" />
          <button v-bind="api.getTriggerProps()">▼</button>
        </div>
      </div>
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()">
          <ul v-bind="api.getListProps()">
            <li v-for="item in items" :key="item.value" v-bind="api.getItemProps({ item })">
              <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
              <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
            </li>
          </ul>
        </div>
      </div>
      <button type="submit">Submit</button>
    </form>
    <p>Submitted: <output data-testid="submit-count">{{ submitCount }}</output></p>
  </main>
</template>
