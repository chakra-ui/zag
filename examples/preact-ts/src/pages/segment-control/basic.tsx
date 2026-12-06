import { normalizeProps, useMachine } from "@zag-js/preact"
import * as segmentedControl from "@zag-js/segmented-control"
import { segmentControls, radioData } from "@zag-js/shared"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/segmented-control.css"

export default function Page() {
  const controls = useControls(segmentControls)

  const service = useMachine(segmentedControl.machine, {
    id: useId(),
    name: "fruit",
    orientation: "horizontal",
    ...controls.context,
  })

  const api = segmentedControl.connect(service, normalizeProps)

  return (
    <>
      <main className="segmented-control">
        <div {...api.getRootProps()}>
          <div {...api.getIndicatorProps()} />
          {radioData.map((opt) => (
            <button key={opt.id} data-testid={`radio-${opt.id}`} {...api.getItemProps({ value: opt.id })}>
              <span data-testid={`label-${opt.id}`} {...api.getItemTextProps({ value: opt.id })}>
                {opt.label}
              </span>
            </button>
          ))}
          <input {...api.getHiddenInputProps()} />
        </div>
        <button onClick={api.clearValue}>reset</button>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
