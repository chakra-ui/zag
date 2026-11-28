import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { colorPickerControls } from "@zag-js/shared"
import { serializeForm } from "@zag-js/dom-query/form"
import { useId } from "preact/hooks"
import { Show } from "../../components/show"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/color-picker.css"

const presets = ["#f47373", "#697689"]

const EyeDropIcon = () => (
  <svg
    stroke="currentColor"
    fill="currentColor"
    strokeWidth="0"
    viewBox="0 0 24 24"
    height="1em"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="m4 15.76-1 4A1 1 0 0 0 3.75 21a1 1 0 0 0 .49 0l4-1a1 1 0 0 0 .47-.26L17 11.41l1.29 1.3 1.42-1.42-1.3-1.29L21 7.41a2 2 0 0 0 0-2.82L19.41 3a2 2 0 0 0-2.82 0L14 5.59l-1.3-1.3-1.42 1.42L12.58 7l-8.29 8.29a1 1 0 0 0-.29.47zm1.87.75L14 8.42 15.58 10l-8.09 8.1-2.12.53z"></path>
  </svg>
)

export default function Page() {
  const controls = useControls(colorPickerControls)

  const service = useMachine(colorPicker.machine, {
    id: useId(),
    name: "color",
    format: "hsla",
    defaultOpen: true,
    defaultValue: colorPicker.parse("hsl(0, 100%, 50%)"),
    ...controls.context,
  })

  const api = colorPicker.connect(service, normalizeProps)

  return (
    <>
      <main className="color-picker">
        <form
          onChange={(e) => {
            console.log("change:", serializeForm(e.currentTarget))
          }}
        >
          <input {...api.getHiddenInputProps()} />
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>
              Select Color <span data-testid="value-text">{api.valueAsString}</span>
            </label>

            <div {...api.getControlProps()}>
              <button {...api.getTriggerProps()}>
                <div {...api.getTransparencyGridProps({ size: "10px" })} />
                <div {...api.getSwatchProps({ value: api.value })} />
              </button>
              <input {...api.getChannelInputProps({ channel: "hex" })} />
              <input {...api.getChannelInputProps({ channel: "alpha" })} />
            </div>

            <div {...api.getPositionerProps()}>
              <div {...api.getContentProps()}>
                <div className="content__inner">
                  <div {...api.getAreaProps()}>
                    <div {...api.getAreaBackgroundProps()} />
                    <div {...api.getAreaThumbProps()} />
                  </div>

                  <div {...api.getChannelSliderProps({ channel: "hue" })}>
                    <div {...api.getChannelSliderTrackProps({ channel: "hue" })} />
                    <div {...api.getChannelSliderThumbProps({ channel: "hue" })} />
                  </div>

                  <div {...api.getChannelSliderProps({ channel: "alpha" })}>
                    <div {...api.getTransparencyGridProps({ size: "12px" })} />
                    <div {...api.getChannelSliderTrackProps({ channel: "alpha" })} />
                    <div {...api.getChannelSliderThumbProps({ channel: "alpha" })} />
                  </div>

                  <Show when={api.format.startsWith("hsl")}>
                    <div className="color-picker-channel-inputs">
                      <label>
                        H <input {...api.getChannelInputProps({ channel: "hue" })} />
                      </label>
                      <label>
                        S <input {...api.getChannelInputProps({ channel: "saturation" })} />
                      </label>
                      <label>
                        L <input {...api.getChannelInputProps({ channel: "lightness" })} />
                      </label>
                      <label>
                        A <input {...api.getChannelInputProps({ channel: "alpha" })} />
                      </label>
                    </div>
                  </Show>

                  <Show when={api.format.startsWith("rgb")}>
                    <div className="color-picker-channel-inputs">
                      <label>
                        R <input {...api.getChannelInputProps({ channel: "red" })} />
                      </label>
                      <label>
                        G <input {...api.getChannelInputProps({ channel: "green" })} />
                      </label>
                      <label>
                        B <input {...api.getChannelInputProps({ channel: "blue" })} />
                      </label>
                      <label>
                        A <input {...api.getChannelInputProps({ channel: "alpha" })} />
                      </label>
                    </div>
                  </Show>

                  <Show when={api.format.startsWith("hsb")}>
                    <div className="color-picker-channel-inputs">
                      <label>
                        H <input {...api.getChannelInputProps({ channel: "hue" })} />
                      </label>
                      <label>
                        S <input {...api.getChannelInputProps({ channel: "saturation" })} />
                      </label>
                      <label>
                        B <input {...api.getChannelInputProps({ channel: "brightness" })} />
                      </label>
                      <label>
                        A <input {...api.getChannelInputProps({ channel: "alpha" })} />
                      </label>
                    </div>
                  </Show>

                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <div style={{ position: "relative" }}>
                      <div {...api.getTransparencyGridProps({ size: "4px" })} />
                      <div {...api.getSwatchProps({ value: api.value })} />
                    </div>
                    <p data-testid="value-text">{api.valueAsString}</p>
                  </div>

                  <input {...api.getChannelInputProps({ channel: "hex" })} />

                  <div {...api.getSwatchGroupProps()} style={{ display: "flex", gap: "10px" }}>
                    {presets.map((preset) => (
                      <button key={preset} {...api.getSwatchTriggerProps({ value: preset })}>
                        <div style={{ position: "relative" }}>
                          <div {...api.getTransparencyGridProps({ size: "4px" })} />
                          <div {...api.getSwatchProps({ value: preset })} />
                        </div>
                      </button>
                    ))}
                  </div>

                  <button {...api.getEyeDropperTriggerProps()}>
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

      <Toolbar viz controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
