import { normalizeProps, useMachine } from "@zag-js/preact"
import { sliderControls } from "@zag-js/shared"
import * as slider from "@zag-js/slider"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/slider.css"

export default function Page() {
  const controls = useControls(sliderControls)
  const [middleDisabled, setMiddleDisabled] = useState(true)

  const service = useMachine(slider.machine, {
    id: useId(),
    name: "quantity",
    defaultValue: [20, 50, 80],
    thumbSize: 20,
    ...controls.context,
  })

  const api = slider.connect(service, normalizeProps)

  return (
    <>
      <main>
        <label>
          <input
            type="checkbox"
            checked={middleDisabled}
            onChange={(e) => setMiddleDisabled(e.currentTarget.checked)}
          />
          Disable the middle thumb
        </label>
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Price range</label>
          <output {...api.getValueTextProps()}>{api.value.join(" – ")}</output>
          <div {...api.getControlProps()}>
            <div {...api.getTrackProps()}>
              <div {...api.getRangeProps()} />
            </div>
            {api.value.map((_, index) => (
              <div key={index} {...api.getThumbProps({ index, disabled: index === 1 && middleDisabled })}>
                <input {...api.getHiddenInputProps({ index, disabled: index === 1 && middleDisabled })} />
              </div>
            ))}
          </div>
        </div>
      </main>
      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
