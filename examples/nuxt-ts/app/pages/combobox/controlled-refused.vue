<script setup lang="ts">
import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/combobox.css"

const collection = combobox.collection({
  items: [
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "vue", label: "Vue" },
  ],
})

const id = useId()
const value = ref(["react"])

const service = useMachine(
  combobox.machine,
  computed<combobox.Props>(() => ({
    id,
    collection,
    value: value.value,
    // The owner refuses Vue, and clearing
    onValueChange: (details) => {
      if (details.value.length > 0 && details.value[0] !== "vue") value.value = details.value
    },
  })),
)

const api = computed(() => combobox.connect(service, normalizeProps))
</script>

<template>
  <main class="combobox">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Framework (Vue is refused)</label>
      <div v-bind="api.getControlProps()">
        <input v-bind="api.getInputProps()" />
        <button v-bind="api.getTriggerProps()">▼</button>
        <button v-bind="api.getClearTriggerProps()">✕</button>
      </div>
    </div>
    <div v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <div v-bind="api.getListProps()">
          <div v-for="item in collection.items" :key="item.value" v-bind="api.getItemProps({ item })">
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <output>value: {{ value.join(", ") }}</output>
  </main>
</template>
