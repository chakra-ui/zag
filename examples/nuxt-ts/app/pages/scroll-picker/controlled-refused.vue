<script setup lang="ts">
import * as scrollPicker from "@zag-js/scroll-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/scroll-picker.css"

const collection = scrollPicker.collection({
  items: ["React", "Vue", "Svelte", "Solid", "Preact", "Lit"],
})

const id = useId()
const value = ref<string | null>("Vue")

const service = useMachine(
  scrollPicker.machine,
  computed<scrollPicker.Props>(() => ({
    id,
    collection,
    value: value.value,
    // The owner refuses Svelte
    onValueChange: (details) => {
      if (details.value !== "Svelte") value.value = details.value
    },
  })),
)

const api = computed(() => scrollPicker.connect(service, normalizeProps))
</script>

<template>
  <main class="scroll-picker">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Framework</label>
      <div v-bind="api.getControlProps()">
        <div v-bind="api.getViewportProps()">
          <div v-for="item in collection.items" :key="item" v-bind="api.getItemProps({ item })">
            <span>{{ item }}</span>
          </div>
        </div>
        <div v-bind="api.getIndicatorProps()" />
      </div>
      <input v-bind="api.getHiddenInputProps()" />
    </div>
    <output>value: {{ value }} (Svelte is refused)</output>
  </main>
</template>
