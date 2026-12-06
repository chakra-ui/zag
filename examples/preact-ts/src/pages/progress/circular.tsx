import { normalizeProps, useMachine } from "@zag-js/preact"
import * as progress from "@zag-js/progress"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/progress.css"

export default function Page() {
  const [value, setValue] = useState(40)

  const service = useMachine(progress.machine, {
    id: useId(),
    value,
  })

  const api = progress.connect(service, normalizeProps)

  return (
    <>
      <main className="progress">
        <div className="vstack gap-4">
          <div {...api.getRootProps()}>
            <span {...api.getLabelProps()}>Syncing</span>
            <div className="progress-circle-wrap">
              <svg {...api.getCircleProps()}>
                <circle {...api.getCircleTrackProps()} />
                <circle {...api.getCircleRangeProps()} />
              </svg>
              <span {...api.getValueTextProps()}>{api.percentAsString}</span>
            </div>
          </div>

          <div className="hstack">
            <button onClick={() => setValue((api.value ?? 0) - 20)}>Decrease</button>
            <button onClick={() => setValue((api.value ?? 0) + 20)}>Increase</button>
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
