import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/color-picker.css"

const sliders = [
  { label: "Hue", channel: "hue" },
  { label: "Sat", channel: "saturation" },
  { label: "Light", channel: "lightness" },
  { label: "Alpha", channel: "alpha" },
] as const

export default function Page() {
  const service = useMachine(colorPicker.machine, {
    id: useId(),
    inline: true,
    defaultValue: colorPicker.parse("hsl(180, 100%, 50%)"),
  })

  const api = colorPicker.connect(service, normalizeProps)

  return (
    <>
      <main className="color-picker">
        <div {...api.getRootProps()}>
          <div {...api.getContentProps()} className="channel-sliders">
            <div className="channel-sliders__preview">
              <div className="channel-sliders__swatch">
                <div {...api.getTransparencyGridProps({ size: "8px" })} />
                <div {...api.getSwatchProps({ value: api.value })} />
              </div>
              <div className="channel-sliders__value vertical-sliders__value">
                <span {...api.getValueTextProps()}>{api.valueAsString}</span>
                <button {...api.getFormatTriggerProps()}>Format: {api.format}</button>
              </div>
            </div>

            <div className="vertical-sliders">
              {sliders.map(({ channel, label }) => {
                const props = { channel, format: "hsla", orientation: "vertical" } as const
                return (
                  <div key={channel} className="vertical-sliders__field">
                    <div {...api.getChannelSliderProps(props)}>
                      {channel === "alpha" && <div {...api.getTransparencyGridProps({ size: "8px" })} />}
                      <div {...api.getChannelSliderTrackProps(props)} />
                      <div {...api.getChannelSliderThumbProps(props)} />
                    </div>
                    <label {...api.getChannelSliderLabelProps(props)}>{label}</label>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
