<script setup lang="ts">
import * as scrollPicker from "@zag-js/scroll-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/scroll-picker.css"

const frameworks = scrollPicker.collection({
  items: [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "solid", label: "Solid" },
    { value: "angular", label: "Angular", disabled: true },
    { value: "preact", label: "Preact" },
    { value: "lit", label: "Lit" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

const hours = scrollPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
})

const log = ref<string[]>([])

const service = useMachine(scrollPicker.machine, {
  id: useId(),
  collection: frameworks,
  defaultValue: "svelte",
  name: "framework",
  onValueChange(details) {
    log.value = [`${details.value} (${details.reason ?? "none"})`, ...log.value].slice(0, 6)
  },
})

const hourService = useMachine(scrollPicker.machine, {
  id: useId(),
  collection: hours,
  defaultValue: "09",
})

const api = computed(() => scrollPicker.connect(service, normalizeProps))
const hourApi = computed(() => scrollPicker.connect(hourService, normalizeProps))
</script>

<template>
  <main class="scroll-picker">
    <div class="scroll-picker-group">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Framework</label>
        <div v-bind="api.getControlProps()">
          <div v-bind="api.getViewportProps()">
            <div v-for="item in frameworks.items" :key="item.value" v-bind="api.getItemProps({ item })">
              <span>{{ item.label }}</span>
            </div>
          </div>
          <div v-bind="api.getIndicatorProps()" />
        </div>
        <input v-bind="api.getHiddenInputProps()" />
      </div>

      <div v-bind="hourApi.getRootProps()">
        <label v-bind="hourApi.getLabelProps()">Hour</label>
        <div v-bind="hourApi.getControlProps()">
          <div v-bind="hourApi.getViewportProps()">
            <div v-for="item in hours.items" :key="item" v-bind="hourApi.getItemProps({ item })">
              <span>{{ item }}</span>
            </div>
          </div>
          <div v-bind="hourApi.getIndicatorProps()" />
        </div>
      </div>
    </div>

    <button @click="api.setValue('react')">Set to React</button>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
    <pre>{{ log.join("\n") }}</pre>
  </Toolbar>
</template>
