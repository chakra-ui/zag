<script setup lang="ts">
import { serializeForm } from "@zag-js/dom-query/form"
import * as zagSwitch from "@zag-js/switch"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { useId } from "vue"
import "@styles/switch.css"

const id = useId()
const checked = ref(false)
const output = ref<string | null>(null)

const service = useMachine(
  zagSwitch.machine,
  computed<zagSwitch.Props>(() => ({
    id,
    name: "notifications",
    checked: checked.value,
    onCheckedChange: (details) => {
      checked.value = details.checked
    },
  })),
)
const api = computed(() => zagSwitch.connect(service, normalizeProps))

function onSubmit(e: Event) {
  const params = new URLSearchParams(serializeForm(e.currentTarget as HTMLFormElement) as Record<string, string>)
  output.value = params.toString() || "(no fields sent)"
}
</script>

<template>
  <main>
    <div class="switch-form">
      <p class="hint">State lives in the parent; the switch reports changes.</p>
      <form @submit.prevent="onSubmit">
        <label v-bind="api.getRootProps()">
          <input v-bind="api.getHiddenInputProps()" />
          <span v-bind="api.getControlProps()">
            <span v-bind="api.getThumbProps()" />
          </span>
          <span v-bind="api.getLabelProps()">Notifications</span>
        </label>
        <div class="actions">
          <button type="button" @click="checked = !checked">Toggle from outside</button>
          <button type="submit">Save</button>
        </div>
      </form>
      <p class="hint">checked: {{ String(checked) }}</p>
      <pre v-if="output" class="output" data-testid="form-output">{{ output }}</pre>
    </div>
  </main>
</template>
