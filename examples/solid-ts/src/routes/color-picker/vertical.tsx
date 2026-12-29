import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/color-picker.css"

const sliders = [
  { label: "Hue", channel: "hue" },
  { label: "Sat", channel: "saturation" },
  { label: "Light", channel: "lightness" },
  { label: "Alpha", channel: "alpha" },
] as const

export default function Page() {
  const service = useMachine(colorPicker.machine, {
    id: createUniqueId(),
    inline: true,
    defaultValue: colorPicker.parse("hsl(180, 100%, 50%)"),
  })

  const api = createMemo(() => colorPicker.connect(service, normalizeProps))

  return (
    <>
      <main class="color-picker">
        <div {...api().getRootProps()}>
          <div {...api().getContentProps()} class="channel-sliders">
            <div class="channel-sliders__preview">
              <div class="channel-sliders__swatch">
                <div {...api().getTransparencyGridProps({ size: "8px" })} />
                <div {...api().getSwatchProps({ value: api().value })} />
              </div>
              <div class="channel-sliders__value vertical-sliders__value">
                <span {...api().getValueTextProps()}>{api().valueAsString}</span>
                <button {...api().getFormatTriggerProps()}>Format: {api().format}</button>
              </div>
            </div>

            <div class="vertical-sliders">
              <For each={sliders}>
                {({ channel, label }) => {
                  const props = { channel, format: "hsla", orientation: "vertical" } as const
                  return (
                    <div class="vertical-sliders__field">
                      <div {...api().getChannelSliderProps(props)}>
                        <Show when={channel === "alpha"}>
                          <div {...api().getTransparencyGridProps({ size: "8px" })} />
                        </Show>
                        <div {...api().getChannelSliderTrackProps(props)} />
                        <div {...api().getChannelSliderThumbProps(props)} />
                      </div>
                      <label {...api().getChannelSliderLabelProps(props)}>{label}</label>
                    </div>
                  )
                }}
              </For>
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
