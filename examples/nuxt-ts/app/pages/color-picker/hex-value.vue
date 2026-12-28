<script setup lang="ts">
import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/color-picker.css"

const hex = ref("#111827")
const sliderFormat = ref<colorPicker.ColorFormat>()

const id = useId()
const service = useMachine(
  colorPicker.machine,
  computed(() => ({
    id,
    inline: true,
    format: "rgba",
    value: colorPicker.parse(hex.value),
    onValueChange: (details) => {
      hex.value = details.value.toString("hex")
    },
  })),
)

const api = computed(() => colorPicker.connect(service, normalizeProps))
</script>

<template>
  <main class="color-picker">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getContentProps()" class="channel-sliders">
        <div class="channel-sliders__preview">
          <div class="channel-sliders__swatch">
            <div v-bind="api.getSwatchProps({ value: api.value })" />
          </div>
          <output aria-label="Hex value">{{ hex }}</output>
        </div>

        <div class="channel-sliders__field">
          <div class="channel-sliders__header">
            <label v-bind="api.getChannelSliderLabelProps({ channel: 'hue' })">Hue</label>
            <span v-bind="api.getChannelSliderValueTextProps({ channel: 'hue' })">{{
              api.getChannelValueText("hue")
            }}</span>
          </div>
          <div v-bind="api.getChannelSliderProps({ channel: 'hue', format: sliderFormat })">
            <div v-bind="api.getChannelSliderTrackProps({ channel: 'hue', format: sliderFormat })" />
            <div v-bind="api.getChannelSliderThumbProps({ channel: 'hue', format: sliderFormat })" />
          </div>
        </div>

        <label class="channel-sliders__field">
          Slider format
          <select v-model="sliderFormat">
            <option :value="undefined">Default</option>
            <option value="hsla">hsla</option>
            <option value="hsba">hsba</option>
          </select>
        </label>

        <button type="button" @click="hex = '#336699'">Set to #336699</button>
      </div>
    </div>
  </main>
</template>
