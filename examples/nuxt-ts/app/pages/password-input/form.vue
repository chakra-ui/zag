<script setup lang="ts">
import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { ref, useId } from "vue"
import { EyeIcon, EyeOffIcon } from "lucide-vue-next"

const output = ref("")

const service = useMachine(passwordInput.machine, { id: useId(), name: "password" })

const api = computed(() => passwordInput.connect(service, normalizeProps))

const onSubmit = (event: Event) => {
  const data = new FormData(event.currentTarget as HTMLFormElement)
  output.value = [...data.keys()].join(", ")
}
</script>

<template>
  <main class="password-input">
    <form @submit.prevent="onSubmit" @reset="output = ''">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Password</label>

        <div v-bind="api.getControlProps()">
          <input v-bind="api.getInputProps()" />
          <button v-bind="api.getVisibilityTriggerProps()">
            <span v-bind="api.getIndicatorProps()">
              <EyeIcon v-if="api.visible" />
              <EyeOffIcon v-else />
            </span>
          </button>
        </div>
      </div>
      <button type="submit">Submit</button>
      <button type="reset">Reset</button>
    </form>
    <output>{{ output && `Submitted: ${output}` }}</output>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
