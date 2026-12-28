<script lang="ts">
  import * as colorPicker from "@zag-js/color-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/color-picker.css"

  let hex = $state("#111827")
  let sliderFormat = $state<colorPicker.ColorFormat>()

  const id = $props.id()
  const service = useMachine(colorPicker.machine, () => ({
    id,
    inline: true,
    format: "rgba" as const,
    value: colorPicker.parse(hex),
    onValueChange: (details) => (hex = details.value.toString("hex")),
  }))

  const api = $derived(colorPicker.connect(service, normalizeProps))
</script>

<main class="color-picker">
  <div {...api.getRootProps()}>
    <div {...api.getContentProps()} class="channel-sliders">
      <div class="channel-sliders__preview">
        <div class="channel-sliders__swatch">
          <div {...api.getSwatchProps({ value: api.value })}></div>
        </div>
        <output aria-label="Hex value">{hex}</output>
      </div>

      <div class="channel-sliders__field">
        <div class="channel-sliders__header">
          <!-- svelte-ignore a11y_label_has_associated_control -->
          <label {...api.getChannelSliderLabelProps({ channel: "hue" })}>Hue</label>
          <span {...api.getChannelSliderValueTextProps({ channel: "hue" })}>{api.getChannelValueText("hue")}</span>
        </div>
        <div {...api.getChannelSliderProps({ channel: "hue", format: sliderFormat })}>
          <div {...api.getChannelSliderTrackProps({ channel: "hue", format: sliderFormat })}></div>
          <div {...api.getChannelSliderThumbProps({ channel: "hue", format: sliderFormat })}></div>
        </div>
      </div>

      <label class="channel-sliders__field">
        Slider format
        <select bind:value={sliderFormat}>
          <option value={undefined}>Default</option>
          <option value="hsla">hsla</option>
          <option value="hsba">hsba</option>
        </select>
      </label>

      <button type="button" onclick={() => (hex = "#336699")}> Set to #336699 </button>
    </div>
  </div>
</main>
