<script setup lang="ts">
import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/color-picker.css"

const sliders = [
  { label: "Hue", props: { channel: "hue", format: "hsla", orientation: "vertical" } },
  { label: "Sat", props: { channel: "saturation", format: "hsla", orientation: "vertical" } },
  { label: "Light", props: { channel: "lightness", format: "hsla", orientation: "vertical" } },
  { label: "Alpha", props: { channel: "alpha", format: "hsla", orientation: "vertical" } },
] as const

const service = useMachine(colorPicker.machine, {
  id: useId(),
  inline: true,
  defaultValue: colorPicker.parse("hsl(180, 100%, 50%)"),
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
          <div class="channel-sliders__value vertical-sliders__value">
            <span v-bind="api.getValueTextProps()">{{ api.valueAsString }}</span>
            <button v-bind="api.getFormatTriggerProps()">Format: {{ api.format }}</button>
          </div>
        </div>

        <div class="vertical-sliders">
          <div v-for="{ label, props } in sliders" :key="label" class="vertical-sliders__field">
            <div v-bind="api.getChannelSliderProps(props)">
              <div v-if="props.channel === 'alpha'" v-bind="api.getTransparencyGridProps({ size: '8px' })" />
              <div v-bind="api.getChannelSliderTrackProps(props)" />
              <div v-bind="api.getChannelSliderThumbProps(props)" />
            </div>
            <label v-bind="api.getChannelSliderLabelProps(props)">{{ label }}</label>
          </div>
        </div>
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
