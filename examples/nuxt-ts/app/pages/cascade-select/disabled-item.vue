<script setup lang="ts">
import * as cascadeSelect from "@zag-js/cascade-select"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/cascade-select.css"

const rootNode = {
  label: "World",
  value: "world",
  children: [
    {
      label: "Africa",
      value: "africa",
      children: [
        { label: "Kenya", value: "kenya" },
        { label: "Ghana", value: "ghana" },
      ],
    },
    { label: "Asia", value: "asia", children: [{ label: "Japan", value: "japan" }] },
  ],
}

// Ghana is unavailable from the start, Kenya becomes unavailable while it's highlighted
const unavailable = ref(["ghana"])

const collection = computed(() => {
  const values = unavailable.value
  return cascadeSelect.collection({ rootNode, isNodeDisabled: (node) => values.includes(node.value) })
})

const id = useId()
const service = useMachine(
  cascadeSelect.machine,
  computed(() => ({
    id,
    collection: collection.value,
    defaultValue: [["africa", "ghana"]],
    onHighlightChange({ highlightedValue }: { highlightedValue: string[] }) {
      if (highlightedValue.includes("kenya")) unavailable.value = ["ghana", "kenya"]
    },
  })),
)

const api = computed(() => cascadeSelect.connect(service, normalizeProps))

const lists = computed(() => {
  const root = { indexPath: [] as number[], value: [] as string[], item: collection.value.rootNode }
  const { highlightedChild, highlightedIndex } = api.value.getItemState(root)
  const parents = highlightedChild
    ? [root, { indexPath: [highlightedIndex], value: [highlightedChild.value], item: highlightedChild }]
    : [root]
  return parents.map((parent) => ({
    parent,
    items: collection.value.getNodeChildren(parent.item).map((item, index) => ({
      indexPath: [...parent.indexPath, index],
      value: [...parent.value, item.value],
      item,
    })),
  }))
})
</script>

<template>
  <main class="cascade-select">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Location</label>
      <div v-bind="api.getControlProps()">
        <button v-bind="api.getTriggerProps()">
          <span v-bind="api.getValueTextProps()">{{ api.valueAsString || "Select a location" }}</span>
          <span v-bind="api.getIndicatorProps()">▼</span>
        </button>
      </div>
      <Teleport to="#teleports">
        <div v-bind="api.getPositionerProps()">
          <div v-bind="api.getContentProps()">
            <ul v-for="list in lists" :key="list.parent.indexPath.length" v-bind="api.getListProps(list.parent)">
              <li v-for="itemProps in list.items" :key="itemProps.item.value" v-bind="api.getItemProps(itemProps)">
                <span v-bind="api.getItemTextProps(itemProps)">{{ itemProps.item.label }}</span>
                <span v-bind="api.getItemIndicatorProps(itemProps)">✓</span>
              </li>
            </ul>
          </div>
        </div>
      </Teleport>
    </div>
  </main>
</template>
