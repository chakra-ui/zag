import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createUniqueId } from "solid-js"
import "@styles/color-picker.css"

export default function Page() {
  const service = useMachine(colorPicker.machine, {
    id: createUniqueId(),
    inline: true,
    defaultFormat: "rgba",
    defaultValue: colorPicker.parse("#808080"),
  })

  const api = createMemo(() => colorPicker.connect(service, normalizeProps))

  return (
    <main class="color-picker">
      <div {...api().getRootProps()}>
        <div {...api().getContentProps()} class="channel-sliders">
          <div class="channel-sliders__preview">
            <div class="channel-sliders__swatch">
              <div {...api().getTransparencyGridProps({ size: "8px" })} />
              <div {...api().getSwatchProps({ value: api().value })} />
            </div>
            <span {...api().getValueTextProps()}>{api().valueAsString}</span>
          </div>

          <div class="channel-sliders__field">
            <div class="channel-sliders__header">
              <label {...api().getChannelSliderLabelProps({ channel: "hue" })}>Hue</label>
              <span {...api().getChannelSliderValueTextProps({ channel: "hue" })}>
                {api().getChannelValueText("hue")}
              </span>
            </div>
            <div {...api().getChannelSliderProps({ channel: "hue" })}>
              <div {...api().getChannelSliderTrackProps({ channel: "hue" })} />
              <div {...api().getChannelSliderThumbProps({ channel: "hue" })} />
            </div>
          </div>

          <div class="color-picker-channel-inputs">
            <label>
              H
              <input {...api().getChannelInputProps({ channel: "hue" })} />
            </label>
            <label>
              S
              <input {...api().getChannelInputProps({ channel: "saturation" })} />
            </label>
          </div>

          <button type="button" onClick={() => api().setChannelValue("hue", 120)}>
            Set hue to 120
          </button>
          <button type="button" onClick={() => api().setChannelValue("saturation", 100)}>
            Set saturation to 100
          </button>
          <button type="button" onClick={() => api().setAlpha(0.5)}>
            Set alpha to 0.5
          </button>
        </div>
      </div>
    </main>
  )
}
