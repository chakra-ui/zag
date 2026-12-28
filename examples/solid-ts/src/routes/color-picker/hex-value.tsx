import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/color-picker.css"

export default function Page() {
  const [hex, setHex] = createSignal("#111827")
  const [sliderFormat, setSliderFormat] = createSignal<colorPicker.ColorFormat>()

  const id = createUniqueId()
  const service = useMachine(colorPicker.machine, (): colorPicker.Props => ({
    id,
    inline: true,
    format: "rgba",
    value: colorPicker.parse(hex()),
    onValueChange: (details) => setHex(details.value.toString("hex")),
  }))

  const api = createMemo(() => colorPicker.connect(service, normalizeProps))

  return (
    <main class="color-picker">
      <div {...api().getRootProps()}>
        <div {...api().getContentProps()} class="channel-sliders">
          <div class="channel-sliders__preview">
            <div class="channel-sliders__swatch">
              <div {...api().getSwatchProps({ value: api().value })} />
            </div>
            <output aria-label="Hex value">{hex()}</output>
          </div>

          <div class="channel-sliders__field">
            <div class="channel-sliders__header">
              <label {...api().getChannelSliderLabelProps({ channel: "hue" })}>Hue</label>
              <span {...api().getChannelSliderValueTextProps({ channel: "hue" })}>
                {api().getChannelValueText("hue")}
              </span>
            </div>
            <div {...api().getChannelSliderProps({ channel: "hue", format: sliderFormat() })}>
              <div {...api().getChannelSliderTrackProps({ channel: "hue", format: sliderFormat() })} />
              <div {...api().getChannelSliderThumbProps({ channel: "hue", format: sliderFormat() })} />
            </div>
          </div>

          <label class="channel-sliders__field">
            Slider format
            <select
              value={sliderFormat() ?? ""}
              onChange={(event) =>
                setSliderFormat((event.currentTarget.value || undefined) as colorPicker.ColorFormat | undefined)
              }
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
