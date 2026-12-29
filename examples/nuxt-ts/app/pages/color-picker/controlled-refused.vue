<script setup lang="ts">
import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/color-picker.css"

const brand = colorPicker.parse("hsl(0, 100%, 50%)")

const id = useId()

const service = useMachine(colorPicker.machine, {
  id,
  inline: true,
  // The brand color is locked: the owner refuses every change
  value: brand,
  format: "hsla",
})

const api = computed(() => colorPicker.connect(service, normalizeProps))
</script>

<template>
  <main class="color-picker">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getContentProps()">
        <div class="content__inner">
          <select v-bind="api.getFormatSelectProps()">
            <option value="hsla">HSLA</option>
            <option value="rgba">RGBA</option>
          </select>
          <div class="color-picker-channel-inputs">
            <label> H <input v-bind="api.getChannelInputProps({ channel: 'hue' })" /> </label>
            <label> S <input v-bind="api.getChannelInputProps({ channel: 'saturation' })" /> </label>
          </div>
          <input v-bind="api.getChannelInputProps({ channel: 'hex' })" />
          <output>{{ api.valueAsString }}</output>
        </div>
      </div>
    </div>
  </main>
</template>
