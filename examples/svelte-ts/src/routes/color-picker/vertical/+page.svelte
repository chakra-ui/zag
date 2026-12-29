<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as colorPicker from "@zag-js/color-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/color-picker.css"

  const sliders = [
    { label: "Hue", props: { channel: "hue", format: "hsla", orientation: "vertical" } },
    { label: "Sat", props: { channel: "saturation", format: "hsla", orientation: "vertical" } },
    { label: "Light", props: { channel: "lightness", format: "hsla", orientation: "vertical" } },
    { label: "Alpha", props: { channel: "alpha", format: "hsla", orientation: "vertical" } },
  ] as const

  const id = $props.id()
  const service = useMachine(colorPicker.machine, {
    id,
    inline: true,
    defaultValue: colorPicker.parse("hsl(180, 100%, 50%)"),
  })

  const api = $derived(colorPicker.connect(service, normalizeProps))
</script>

<main class="color-picker">
  <div {...api.getRootProps()}>
    <div {...api.getContentProps()} class="channel-sliders">
      <div class="channel-sliders__preview">
        <div class="channel-sliders__swatch">
          <div {...api.getTransparencyGridProps({ size: "8px" })}></div>
          <div {...api.getSwatchProps({ value: api.value })}></div>
        </div>
        <div class="channel-sliders__value vertical-sliders__value">
          <span {...api.getValueTextProps()}>{api.valueAsString}</span>
          <button {...api.getFormatTriggerProps()}>Format: {api.format}</button>
        </div>
      </div>

      <div class="vertical-sliders">
        {#each sliders as { label, props } (label)}
          <div class="vertical-sliders__field">
            <div {...api.getChannelSliderProps(props)}>
              {#if props.channel === "alpha"}
                <div {...api.getTransparencyGridProps({ size: "8px" })}></div>
              {/if}
              <div {...api.getChannelSliderTrackProps(props)}></div>
              <div {...api.getChannelSliderThumbProps(props)}></div>
            </div>
            <!-- svelte-ignore a11y_label_has_associated_control -->
            <label {...api.getChannelSliderLabelProps(props)}>{label}</label>
          </div>
        {/each}
      </div>
    </div>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
