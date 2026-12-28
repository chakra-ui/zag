<script setup lang="ts">
import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/color-picker.css"

const service = useMachine(colorPicker.machine, {
  id: useId(),
  inline: true,
  defaultFormat: "rgba",
  defaultValue: colorPicker.parse("#808080"),
})

const api = computed(() => colorPicker.connect(service, normalizeProps))
</script>

<template>
  <main class="color-picker">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getContentProps()" class="channel-sliders">
        <div class="channel-sliders__preview">
          <div class="channel-sliders__swatch">
            <div v-bind="api.getTransparencyGridProps({ size: '8px' })" />
            <div v-bind="api.getSwatchProps({ value: api.value })" />
          </div>
          <span v-bind="api.getValueTextProps()">{{ api.valueAsString }}</span>
        </div>

        <div class="channel-sliders__field">
          <div class="channel-sliders__header">
            <label v-bind="api.getChannelSliderLabelProps({ channel: 'hue' })">Hue</label>
            <span v-bind="api.getChannelSliderValueTextProps({ channel: 'hue' })">{{
              api.getChannelValueText("hue")
            }}</span>
          </div>
          <div v-bind="api.getChannelSliderProps({ channel: 'hue' })">
            <div v-bind="api.getChannelSliderTrackProps({ channel: 'hue' })" />
            <div v-bind="api.getChannelSliderThumbProps({ channel: 'hue' })" />
          </div>
        </div>

        <div class="color-picker-channel-inputs">
          <label>
            H
            <input v-bind="api.getChannelInputProps({ channel: 'hue' })" />
          </label>
          <label>
            S
            <input v-bind="api.getChannelInputProps({ channel: 'saturation' })" />
          </label>
        </div>

        <button type="button" @click="api.setChannelValue('hue', 120)">Set hue to 120</button>
        <button type="button" @click="api.setChannelValue('saturation', 100)">Set saturation to 100</button>
        <button type="button" @click="api.setAlpha(0.5)">Set alpha to 0.5</button>
      </div>
    </div>
  </main>
</template>
