<script setup lang="ts">
import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/combobox.css"

interface Item {
  label: string
  value: string
}

const toItem = (label: string): Item => ({ label, value: label.toLowerCase() })

const initialItems = ["Bug", "Feature", "Enhancement", "Documentation"].map(toItem)

const { contains } = createFilter({ sensitivity: "base" })

const items = ref(initialItems)
const savedItems = ref<Item[]>([])
const query = ref("")

const filtered = computed(() => items.value.filter((item) => contains(item.label, query.value.trim())))

const collection = computed(() =>
  combobox.collection({
    items: filtered.value,
    itemToValue: (item) => item.value,
    itemToString: (item) => item.label,
  }),
)

const id = useId()

const service = useMachine(
  combobox.machine as combobox.Machine<Item>,
  computed(() => ({
    id,
    collection: collection.value,
    autoHighlight: true,
    onOpenChange({ open, reason }) {
      // Show every item, unless it opened because the user typed
      if (open && reason !== "input-change") query.value = ""
    },
    onInputValueChange({ inputValue, reason }) {
      if (reason !== "input-change") return
      query.value = inputValue
    },
    // Saved on the server, but the list only has it after the next refresh
    onCreate({ inputValue }) {
      const item = toItem(inputValue)
      savedItems.value = [...savedItems.value, item]
      return item.value
    },
  })),
)

const api = computed(() => combobox.connect(service, normalizeProps))
const create = computed(() => api.value.getCreateItemState())
</script>

<template>
  <main class="combobox">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Label</label>
      <div v-bind="api.getControlProps()">
        <input v-bind="api.getInputProps()" placeholder="Search or create" />
        <button v-bind="api.getTriggerProps()">▼</button>
        <button v-bind="api.getClearTriggerProps()">
          <XIcon />
        </button>
      </div>
    </div>
    <button @click="items = [...initialItems, ...savedItems]">Refresh items</button>
    <pre data-testid="value">value: {{ JSON.stringify(api.value) }}</pre>
    <div v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <div v-bind="api.getListProps()">
          <div v-for="item in filtered" :key="item.value" v-bind="api.getItemProps({ item })">
            <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
            <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
          </div>
          <div v-bind="api.getCreateItemProps()">Create "{{ create.inputValue }}"</div>
        </div>
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
