import * as colorPicker from "@zag-js/color-picker"
import { colorPickerControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { serializeForm } from "@zag-js/dom-query/form"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/color-picker.css"

const presets = ["#f47373", "oklch(0.7 0.2 200)", "#9f7aea"]

export default function Page() {
  const controls = useControls({
    ...colorPickerControls,
    format: { ...colorPickerControls.format, defaultValue: "oklch" },
  })

  const service = useMachine(
    colorPicker.machine,
    controls.mergeProps<colorPicker.Props>({
      id: createUniqueId(),
      name: "color",
      defaultValue: colorPicker.parse("oklch(0.65 0.15 250)"),
    }),
  )

  const api = createMemo(() => colorPicker.connect(service, normalizeProps))
  const gamutOverlay = createMemo(() => api().getGamutOverlay())

  return (
    <>
      <main class="color-picker">
        <form
          onChange={(e) => {
            console.log("change:", serializeForm(e.currentTarget))
          }}
        >
          <input {...api().getHiddenInputProps()} />
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>
              OKLCH (wide gamut) <span data-testid="value-text">{api().valueAsString}</span>
            </label>

            <div {...api().getControlProps()}>
              <button {...api().getTriggerProps()}>
                <div {...api().getTransparencyGridProps({ size: "10px" })} />
                <div {...api().getSwatchProps({ value: api().value })} />
              </button>
              <input {...api().getChannelInputProps({ channel: "hex" })} />
              <input {...api().getChannelInputProps({ channel: "alpha" })} />
            </div>

            <div {...api().getPositionerProps()}>
              <div {...api().getContentProps()}>
                <div class="content__inner">
                  <div {...api().getAreaProps()}>
                    <div {...api().getAreaBackgroundProps()} />
                    <Show when={gamutOverlay()}>
                      {(overlay) => (
                        <svg {...api().getGamutOverlayProps()}>
                          <path
                            d={overlay().path}
                            fill="none"
                            stroke="rgba(255,255,255,0.7)"
                            stroke-width="1.5"
                            vector-effect="non-scaling-stroke"
                          />
                          <text
                            x={overlay().labelPosition.x}
                            y={overlay().labelPosition.y}
                            fill="rgba(255,255,255,0.7)"
                            font-size="6"
                            font-family="system-ui, sans-serif"
                            text-anchor="end"
                          >
                            sRGB
                          </text>
                        </svg>
                      )}
                    </Show>
                    <div {...api().getAreaThumbProps()} />
                  </div>

                  <div {...api().getChannelSliderProps({ channel: "hue" })}>
                    <div {...api().getChannelSliderTrackProps({ channel: "hue" })} />
                    <div {...api().getChannelSliderThumbProps({ channel: "hue" })} />
                  </div>

                  <div {...api().getChannelSliderProps({ channel: "chroma", format: "oklch" })}>
                    <div {...api().getChannelSliderTrackProps({ channel: "chroma", format: "oklch" })} />
                    <div {...api().getChannelSliderThumbProps({ channel: "chroma", format: "oklch" })} />
                  </div>

                  <div {...api().getChannelSliderProps({ channel: "alpha" })}>
                    <div {...api().getTransparencyGridProps({ size: "12px" })} />
                    <div {...api().getChannelSliderTrackProps({ channel: "alpha" })} />
                    <div {...api().getChannelSliderThumbProps({ channel: "alpha" })} />
                  </div>

                  <Show when={api().format === "oklch"}>
                    <div class="color-picker-channel-inputs">
                      <label>
                        L <input {...api().getChannelInputProps({ channel: "lightness" })} />
                      </label>
                      <label>
                        C <input {...api().getChannelInputProps({ channel: "chroma" })} />
                      </label>
                      <label>
                        H <input {...api().getChannelInputProps({ channel: "hue" })} />
                      </label>
                      <label>
                        A <input {...api().getChannelInputProps({ channel: "alpha" })} />
                      </label>
                    </div>
                  </Show>

                  <p data-testid="value-text">{api().valueAsString}</p>

                  <div {...api().getSwatchGroupProps()} style={{ display: "flex", gap: "10px" }}>
                    <For keyed={false} each={presets}>
                      {(preset) => (
                        <button {...api().getSwatchTriggerProps({ value: preset() })}>
                          <div style={{ position: "relative" }}>
                            <div {...api().getTransparencyGridProps({ size: "4px" })} />
                            <div {...api().getSwatchProps({ value: preset() })} />
                          </div>
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </form>
      </main>

      <Toolbar viz controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
