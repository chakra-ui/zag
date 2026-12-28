"use client"

import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/color-picker.css"

export default function Page() {
  const [hex, setHex] = useState("#111827")
  const [sliderFormat, setSliderFormat] = useState<colorPicker.ColorFormat>()

  const service = useMachine(colorPicker.machine, {
    id: useId(),
    inline: true,
    format: "rgba",
    value: colorPicker.parse(hex),
    onValueChange: (details) => setHex(details.value.toString("hex")),
  })

  const api = colorPicker.connect(service, normalizeProps)

  return (
    <main className="color-picker">
      <div {...api.getRootProps()}>
        <div {...api.getContentProps()} className="channel-sliders">
          <div className="channel-sliders__preview">
            <div className="channel-sliders__swatch">
              <div {...api.getSwatchProps({ value: api.value })} />
            </div>
            <output aria-label="Hex value">{hex}</output>
          </div>

          <div className="channel-sliders__field">
            <div className="channel-sliders__header">
              <label {...api.getChannelSliderLabelProps({ channel: "hue" })}>Hue</label>
              <span {...api.getChannelSliderValueTextProps({ channel: "hue" })}>{api.getChannelValueText("hue")}</span>
            </div>
            <div {...api.getChannelSliderProps({ channel: "hue", format: sliderFormat })}>
              <div {...api.getChannelSliderTrackProps({ channel: "hue", format: sliderFormat })} />
              <div {...api.getChannelSliderThumbProps({ channel: "hue", format: sliderFormat })} />
            </div>
          </div>

          <label className="channel-sliders__field">
            Slider format
            <select
              value={sliderFormat ?? ""}
              onChange={(event) => setSliderFormat((event.currentTarget.value || undefined) as typeof sliderFormat)}
            >
              <option value="">Default</option>
              <option value="hsla">hsla</option>
              <option value="hsba">hsba</option>
            </select>
          </label>

          <button type="button" onClick={() => setHex("#336699")}>
            Set to #336699
          </button>
        </div>
      </div>
    </main>
  )
}
