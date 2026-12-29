<script lang="ts">
  import * as colorPicker from "@zag-js/color-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/color-picker.css"

  const brand = colorPicker.parse("hsl(0, 100%, 50%)")

  const id = $props.id()
  const service = useMachine(colorPicker.machine, {
    id,
    inline: true,
    // The brand color is locked: the owner refuses every change
    value: brand,
    format: "hsla",
  })

  const api = $derived(colorPicker.connect(service, normalizeProps))
</script>

<main class="color-picker">
  <div {...api.getRootProps()}>
    <div {...api.getContentProps()}>
      <div class="content__inner">
        <select {...api.getFormatSelectProps()}>
          <option value="hsla">HSLA</option>
          <option value="rgba">RGBA</option>
        </select>
        <div class="color-picker-channel-inputs">
          <label>H <input {...api.getChannelInputProps({ channel: "hue" })} /></label>
          <label>S <input {...api.getChannelInputProps({ channel: "saturation" })} /></label>
        </div>
        <input {...api.getChannelInputProps({ channel: "hex" })} />
        <output>{api.valueAsString}</output>
      </div>
    </div>
  </div>
</main>
