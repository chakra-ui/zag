<script setup lang="ts">
import { serializeForm } from "@zag-js/dom-query/form"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { useId } from "vue"
import "@styles/radio-group.css"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
]

const id = useId()
const plan = ref<string | null>("free")
const output = ref<string | null>(null)

const service = useMachine(
  radio.machine,
  computed<radio.Props>(() => ({
    id,
    name: "plan",
    value: plan.value,
    onValueChange: (details) => {
      // Enterprise needs a sales call: the parent refuses it
      if (details.value !== "enterprise") plan.value = details.value
    },
  })),
)
const api = computed(() => radio.connect(service, normalizeProps))

function onSubmit(e: Event) {
  const params = new URLSearchParams(serializeForm(e.currentTarget as HTMLFormElement) as Record<string, string>)
  output.value = params.toString() || "(no fields sent)"
}
</script>

<template>
  <main>
    <div class="radio-form">
      <p class="hint">Enterprise needs a sales call, so picking it is refused.</p>
      <form @submit.prevent="onSubmit">
        <div v-bind="api.getRootProps()">
          <span v-bind="api.getLabelProps()">Plan</span>
          <label v-for="item in plans" :key="item.value" v-bind="api.getItemProps({ value: item.value })">
            <div v-bind="api.getItemControlProps({ value: item.value })" />
            <span v-bind="api.getItemTextProps({ value: item.value })">{{ item.label }}</span>
            <input v-bind="api.getItemHiddenInputProps({ value: item.value })" />
          </label>
        </div>
        <div class="actions">
          <button type="submit">Save plan</button>
        </div>
      </form>
      <p class="hint">plan: {{ String(plan) }}</p>
      <pre v-if="output" class="output" data-testid="form-output">{{ output }}</pre>
    </div>
  </main>
</template>
