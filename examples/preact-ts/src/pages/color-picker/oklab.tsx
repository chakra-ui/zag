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

const presets = ["#38a169", "oklab(0.72 -0.05 0.12)", "oklch(0.6 0.2 30)"]

export default function Page() {
  const controls = useControls(colorPickerControls)

  const service = useMachine(colorPicker.machine, {
    id: useId(),
    name: "color",
    ...controls.context,
    format: "oklab",
    defaultValue: colorPicker.parse("oklab(0.7 -0.08 0.1)"),
  })

  const api = colorPicker.connect(service, normalizeProps)
  const gamutOverlay = api.getGamutOverlay()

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
              OKLab (wide gamut) <span data-testid="value-text">{api.valueAsString}</span>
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
                    {gamutOverlay ? (
                      <svg {...api.getGamutOverlayProps()}>
                        <path
                          d={gamutOverlay.path}
                          fill="none"
                          stroke="rgba(255,255,255,0.7)"
                          strokeWidth="1.5"
                          vectorEffect="non-scaling-stroke"
                        />
                        <text
                          x={gamutOverlay.labelPosition.x}
                          y={gamutOverlay.labelPosition.y}
                          fill="rgba(255,255,255,0.7)"
                          fontSize="6"
                          fontFamily="system-ui, sans-serif"
                          textAnchor="end"
                        >
                          sRGB
                        </text>
                      </svg>
                    ) : null}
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

                  <Show when={api.format === "oklab"}>
                    <div className="color-picker-channel-inputs">
                      <label>
                        L <input {...api.getChannelInputProps({ channel: "lightness" })} />
                      </label>
                      <label>
                        a <input {...api.getChannelInputProps({ channel: "a" })} />
                      </label>
                      <label>
                        b <input {...api.getChannelInputProps({ channel: "b" })} />
                      </label>
                      <label>
                        A <input {...api.getChannelInputProps({ channel: "alpha" })} />
                      </label>
                    </div>
                  </Show>

                  <p data-testid="value-text">{api.valueAsString}</p>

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
