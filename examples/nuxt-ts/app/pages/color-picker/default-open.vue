<script setup lang="ts">
import * as colorPicker from "@zag-js/color-picker"
import { colorPickerControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/color-picker.css"

const presets = ["#f47373", "#697689"]

const controls = useControls(colorPickerControls)

const service = useMachine(
  colorPicker.machine,
  controls.mergeProps<colorPicker.Props>({
    id: useId(),
    name: "color",
    defaultOpen: true,
    defaultValue: colorPicker.parse("hsl(0, 100%, 50%)"),
  }),
)

const api = computed(() => colorPicker.connect(service, normalizeProps))

const onFormChange = (e: Event) => {
  console.log("change:", serializeForm(e.currentTarget as HTMLFormElement))
}
</script>

<template>
  <main class="color-picker">
    <form @change="onFormChange">
      <input v-bind="api.getHiddenInputProps()" />
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">
          Select Color <span data-testid="value-text">{{ api.valueAsString }}</span>
        </label>

        <div v-bind="api.getControlProps()">
          <button v-bind="api.getTriggerProps()">
            <div v-bind="api.getTransparencyGridProps({ size: '10px' })" />
            <div v-bind="api.getSwatchProps({ value: api.value })" />
          </button>
          <input v-bind="api.getChannelInputProps({ channel: 'hex' })" />
          <input v-bind="api.getChannelInputProps({ channel: 'alpha' })" />
        </div>

        <div v-bind="api.getPositionerProps()">
          <div v-bind="api.getContentProps()">
            <div class="content__inner">
              <div v-bind="api.getAreaProps()">
                <div v-bind="api.getAreaBackgroundProps()" />
                <div v-bind="api.getAreaThumbProps()" />
              </div>

              <div v-bind="api.getChannelSliderProps({ channel: 'hue' })">
                <div v-bind="api.getChannelSliderTrackProps({ channel: 'hue' })" />
                <div v-bind="api.getChannelSliderThumbProps({ channel: 'hue' })" />
              </div>

              <div v-bind="api.getChannelSliderProps({ channel: 'alpha' })">
                <div v-bind="api.getTransparencyGridProps({ size: '12px' })" />
                <div v-bind="api.getChannelSliderTrackProps({ channel: 'alpha' })" />
                <div v-bind="api.getChannelSliderThumbProps({ channel: 'alpha' })" />
              </div>

              <div v-if="api.format.startsWith('hsl')" class="color-picker-channel-inputs">
                <label>H <input v-bind="api.getChannelInputProps({ channel: 'hue' })" /></label> <label
                  >S <input v-bind="api.getChannelInputProps({ channel: 'saturation' })"
                /></label> <label>L <input v-bind="api.getChannelInputProps({ channel: 'lightness' })" /></label> <label
                  >A <input v-bind="api.getChannelInputProps({ channel: 'alpha' })"
                /></label>
              </div>

              <div v-if="api.format.startsWith('rgb')" class="color-picker-channel-inputs">
                <label>R <input v-bind="api.getChannelInputProps({ channel: 'red' })" /></label> <label
                  >G <input v-bind="api.getChannelInputProps({ channel: 'green' })"
                /></label> <label>B <input v-bind="api.getChannelInputProps({ channel: 'blue' })" /></label> <label
                  >A <input v-bind="api.getChannelInputProps({ channel: 'alpha' })"
                /></label>
              </div>

              <div v-if="api.format.startsWith('hsb')" class="color-picker-channel-inputs">
                <label>H <input v-bind="api.getChannelInputProps({ channel: 'hue' })" /></label> <label
                  >S <input v-bind="api.getChannelInputProps({ channel: 'saturation' })"
                /></label> <label
                  >B <input v-bind="api.getChannelInputProps({ channel: 'brightness' })"
                /></label> <label>A <input v-bind="api.getChannelInputProps({ channel: 'alpha' })" /></label>
              </div>

              <div style="display: flex; gap: 10px; align-items: center">
                <div style="position: relative">
                  <div v-bind="api.getTransparencyGridProps({ size: '4px' })" />
                  <div v-bind="api.getSwatchProps({ value: api.value })" />
                </div>
                <p data-testid="value-text">{{ api.valueAsString }}</p>
              </div>

              <input v-bind="api.getChannelInputProps({ channel: 'hex' })" />

              <div v-bind="api.getSwatchGroupProps()" style="display: flex; gap: 10px">
                <button v-for="preset in presets" :key="preset" v-bind="api.getSwatchTriggerProps({ value: preset })">
                  <div style="position: relative">
                    <div v-bind="api.getTransparencyGridProps({ size: '4px' })" />
                    <div v-bind="api.getSwatchProps({ value: preset })" />
                  </div>
                </button>
              </div>

              <button v-bind="api.getEyeDropperTriggerProps()">
                <EyeDropIcon />
              </button>
            </div>
          </div>
        </div>
      </div>
      <button type="submit">Submit</button>
      <button type="reset">Reset</button>
    </form>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
