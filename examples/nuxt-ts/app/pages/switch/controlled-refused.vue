<script setup lang="ts">
import { serializeForm } from "@zag-js/dom-query/form"
import * as zagSwitch from "@zag-js/switch"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { useId } from "vue"
import "@styles/switch.css"

const twoFactorId = useId()

// Can be turned on, never off
const twoFactor = ref(false)
// Not on this plan: turning it on is refused
const beta = false
const output = ref<string | null>(null)

const twoFactorService = useMachine(
  zagSwitch.machine,
  computed<zagSwitch.Props>(() => ({
    id: twoFactorId,
    name: "twoFactor",
    checked: twoFactor.value,
    onCheckedChange: (details) => {
      if (details.checked) twoFactor.value = true
    },
  })),
)
const twoFactorApi = computed(() => zagSwitch.connect(twoFactorService, normalizeProps))

const betaService = useMachine(zagSwitch.machine, {
  id: useId(),
  name: "beta",
  checked: beta,
  onCheckedChange: () => {},
})
const betaApi = computed(() => zagSwitch.connect(betaService, normalizeProps))

function onSubmit(e: Event) {
  const params = new URLSearchParams(serializeForm(e.currentTarget as HTMLFormElement) as Record<string, string>)
  output.value = params.toString() || "(no fields sent)"
}
</script>

<template>
  <main>
    <div class="switch-form">
      <p class="hint">Two-factor can't be turned off once on. Beta features aren't on this plan.</p>
      <form @submit.prevent="onSubmit">
        <label v-bind="twoFactorApi.getRootProps()">
          <input v-bind="twoFactorApi.getHiddenInputProps()" />
          <span v-bind="twoFactorApi.getControlProps()">
            <span v-bind="twoFactorApi.getThumbProps()" />
          </span>
          <span v-bind="twoFactorApi.getLabelProps()">Two-factor authentication</span>
        </label>
        <label v-bind="betaApi.getRootProps()">
          <input v-bind="betaApi.getHiddenInputProps()" />
          <span v-bind="betaApi.getControlProps()">
            <span v-bind="betaApi.getThumbProps()" />
          </span>
          <span v-bind="betaApi.getLabelProps()">Beta features</span>
        </label>
        <div class="actions">
          <button type="submit">Save</button>
        </div>
      </form>
      <p class="hint">twoFactor: {{ String(twoFactor) }}, beta: {{ String(beta) }}</p>
      <pre v-if="output" class="output" data-testid="form-output">{{ output }}</pre>
    </div>
  </main>
</template>
