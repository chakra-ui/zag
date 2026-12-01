import * as popover from "@zag-js/popover"
import { popoverControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { Portal } from "@solidjs/web"
import { Presence } from "~/components/presence"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/popover.css"

const panelStyle = {
  position: "fixed",
  right: "16px",
  padding: "12px",
  border: "1px solid",
  background: "white",
} as const

// Both panels mount in their own portal after the popover opens
export default function Page() {
  const controls = useControls(popoverControls)
  const [panel, setPanel] = createSignal(false)
  const [pinnedPanel, setPinnedPanel] = createSignal(false)
  const pinnedId = createUniqueId()

  const service = useMachine(
    popover.machine,
    controls.mergeProps<popover.Props>({
      id: createUniqueId(),
      persistentElements: [() => document.getElementById(pinnedId)],
    }),
  )

  const api = createMemo(() => popover.connect(service, normalizeProps))

  return (
    <>
      <main class="popover">
        <div data-part="root">
          <button {...api().getTriggerProps()}>Click me</button>

          <Portal mount={document.body}>
            <div {...api().getPositionerProps()}>
              <Presence class="popover-content" {...api().getContentProps()}>
                <div {...api().getTitleProps()}>Late portals</div>
                <div data-part="body">
                  <button onClick={() => setPanel(true)}>Show panel</button>
                  <button onClick={() => setPinnedPanel(true)}>Show pinned panel</button>
                </div>
              </Presence>
            </div>
          </Portal>

          <Show when={panel()}>
            <Portal mount={document.body}>
              <div role="region" aria-label="Panel" style={{ ...panelStyle, top: "16px" }}>
                <p>Clicking here closes the popover</p>
                <button onClick={() => setPanel(false)}>Hide panel</button>
              </div>
            </Portal>
          </Show>

          <Show when={pinnedPanel()}>
            <Portal mount={document.body}>
              <div id={pinnedId} role="region" aria-label="Pinned panel" style={{ ...panelStyle, top: "120px" }}>
                <p>A persistent element: clicking here keeps the popover open</p>
                <button onClick={() => setPinnedPanel(false)}>Hide pinned panel</button>
              </div>
            </Portal>
          </Show>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
