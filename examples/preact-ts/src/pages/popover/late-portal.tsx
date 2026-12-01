import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/preact"
import { popoverControls } from "@zag-js/shared"
import { useId, useState } from "preact/hooks"
import { Presence } from "../../components/presence"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/popover.css"

const panelStyle = { position: "fixed", right: 16, padding: 12, border: "1px solid", background: "white" } as const

// Both panels mount in their own portal after the popover opens
export default function Page() {
  const controls = useControls(popoverControls)
  const [panel, setPanel] = useState(false)
  const [pinnedPanel, setPinnedPanel] = useState(false)
  const pinnedId = useId()

  const service = useMachine(popover.machine, {
    id: useId(),
    persistentElements: [() => document.getElementById(pinnedId)],
    ...controls.context,
  })

  const api = popover.connect(service, normalizeProps)

  return (
    <>
      <main className="popover">
        <div data-part="root">
          <button {...api.getTriggerProps()}>Click me</button>

          <Portal>
            <div {...api.getPositionerProps()}>
              <Presence className="popover-content" {...api.getContentProps()}>
                <div {...api.getTitleProps()}>Late portals</div>
                <div data-part="body">
                  <button onClick={() => setPanel(true)}>Show panel</button>
                  <button onClick={() => setPinnedPanel(true)}>Show pinned panel</button>
                </div>
              </Presence>
            </div>
          </Portal>

          {panel && (
            <Portal>
              <div role="region" aria-label="Panel" style={{ ...panelStyle, top: 16 }}>
                <p>Clicking here closes the popover</p>
                <button onClick={() => setPanel(false)}>Hide panel</button>
              </div>
            </Portal>
          )}

          {pinnedPanel && (
            <Portal>
              <div id={pinnedId} role="region" aria-label="Pinned panel" style={{ ...panelStyle, top: 120 }}>
                <p>A persistent element: clicking here keeps the popover open</p>
                <button onClick={() => setPinnedPanel(false)}>Hide pinned panel</button>
              </div>
            </Portal>
          )}
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
