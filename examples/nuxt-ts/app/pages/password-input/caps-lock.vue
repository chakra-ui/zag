<script setup lang="ts">
import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { useId } from "vue"
import { EyeIcon, EyeOffIcon, TriangleAlertIcon } from "lucide-vue-next"
import "@styles/password-input.css"

const service = useMachine(passwordInput.machine, { id: useId() })

const api = computed(() => passwordInput.connect(service, normalizeProps))
</script>

<template>
  <main class="password-input">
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

      <p v-if="api.capsLock" class="caps-lock-warning"><TriangleAlertIcon /> Caps Lock is on</p>
    </div>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
