<script setup lang="ts">
import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/vue"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
]

const plan = ref<string | null>("free")
const submitted = ref("")

const id = useId()
const service = useMachine(
  radio.machine,
  computed<radio.Props>(() => ({
    id,
    name: "plan",
    value: plan.value,
    onValueChange(details) {
      // Enterprise needs a sales call, so the parent refuses it
      if (details.value !== "enterprise") plan.value = details.value
    },
  })),
)

const api = computed(() => radio.connect(service, normalizeProps))

function onSubmit(e: Event) {
  submitted.value = String(new FormData(e.currentTarget as HTMLFormElement).get("plan"))
}
</script>

<template>
  <main class="radio">
    <p>Enterprise needs a sales call, so picking it is refused.</p>
    <form @submit.prevent="onSubmit">
      <div v-bind="api.getRootProps()">
        <h3 v-bind="api.getLabelProps()">Plan</h3>
        <label v-for="item in plans" :key="item.value" v-bind="api.getItemProps({ value: item.value })">
          <div v-bind="api.getItemControlProps({ value: item.value })" />
          <span v-bind="api.getItemTextProps({ value: item.value })">{{ item.label }}</span>
          <input v-bind="api.getItemHiddenInputProps({ value: item.value })" />
        </label>
      </div>
      <button type="submit">Save plan</button>
    </form>
    <output>{{ submitted && `Submitted: ${submitted}` }}</output>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
