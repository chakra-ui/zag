import { sliderControls } from "@zag-js/shared"
import * as slider from "@zag-js/slider"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/slider.css"

export default function Page() {
  const controls = useControls(sliderControls)
  const [middleDisabled, setMiddleDisabled] = createSignal(true)

  const service = useMachine(
    slider.machine,
    controls.mergeProps<slider.Props>({
      id: createUniqueId(),
      name: "quantity",
      defaultValue: [20, 50, 80],
      thumbSize: 20,
    }),
  )

  const api = createMemo(() => slider.connect(service, normalizeProps))

  return (
    <>
      <main>
        <label>
          <input
            type="checkbox"
            checked={middleDisabled()}
            onChange={(e) => setMiddleDisabled(e.currentTarget.checked)}
          />
          Disable the middle thumb
        </label>
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Price range</label>
          <output {...api().getValueTextProps()}>{api().value.join(" – ")}</output>
          <div {...api().getControlProps()}>
            <div {...api().getTrackProps()}>
              <div {...api().getRangeProps()} />
            </div>
            <For keyed={false} each={api().value}>
              {(_, index) => (
                <div {...api().getThumbProps({ index, disabled: index === 1 && middleDisabled() })}>
                  <input {...api().getHiddenInputProps({ index, disabled: index === 1 && middleDisabled() })} />
                </div>
              )}
            </For>
          </div>
        </div>
      </main>
      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
