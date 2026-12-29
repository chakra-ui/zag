<script setup lang="ts">
import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/select.css"

const collection = select.collection({
  items: [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ],
})

const id = useId()
const value = ref(["free"])

const service = useMachine(
  select.machine,
  computed<select.Props>(() => ({
    id,
    name: "plan",
    collection,
    value: value.value,
    // Enterprise needs a sales call: the owner refuses it
    onValueChange: (details) => {
      if (details.value[0] !== "enterprise") value.value = details.value
    },
  })),
)

const api = computed(() => select.connect(service, normalizeProps))
</script>

<template>
  <main class="select">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Plan (Enterprise is refused)</label>
      <div v-bind="api.getControlProps()">
        <button v-bind="api.getTriggerProps()">
          <span>{{ api.valueAsString || "Select plan" }}</span>
        </button>
      </div>
      <select v-bind="api.getHiddenSelectProps()">
        <option v-for="item in collection.items" :key="item.value" :value="item.value">{{ item.label }}</option>
      </select>
    </div>
    <div v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <ul v-bind="api.getListProps()">
          <li v-for="item in collection.items" :key="item.value" v-bind="api.getItemProps({ item })">
            <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
          </li>
        </ul>
      </div>
    </div>
    <output>value: {{ value.join(", ") }}</output>
  </main>
</template>
