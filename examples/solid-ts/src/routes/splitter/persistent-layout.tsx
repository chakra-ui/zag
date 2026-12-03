import { createCookieStorage } from "@zag-js/dom-query/storage"
import { normalizeProps, useMachine, useSyncExternalStore } from "@zag-js/solid"
import * as splitter from "@zag-js/splitter"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import "@styles/splitter.css"

// A cookie, so a server-rendered app could read it with `layouts.read()`. One entry per set of panels.
const layouts = createCookieStorage<Record<string, number[]>>({ key: "splitter-layouts", defaultValue: {} })

export default function Page() {
  // This app renders only in the browser, so it reads the cookie directly
  const saved = useSyncExternalStore(layouts.subscribe, layouts.get)

  const [showInspector, setShowInspector] = createSignal(true)

  const panels = createMemo(
    () =>
      [
        { id: "nav", minSize: 20 },
        { id: "content", minSize: 30 },
        showInspector() && { id: "inspector", minSize: 20 },
      ].filter(Boolean) as splitter.PanelData[],
  )

  const layout = createMemo(() => splitter.layout(panels()))

  const id = createUniqueId()
  const service = useMachine(splitter.machine, () => ({
    id,
    panels: panels(),
    defaultSize: saved()[layout()],
    onResizeEnd: (details) => layouts.set({ ...layouts.get(), [layout()]: details.size }),
  }))

  const api = createMemo(() => splitter.connect(service, normalizeProps))

  return (
    <main class="splitter">
      <pre>{JSON.stringify(api().getSizes())}</pre>
      <button onClick={() => setShowInspector((value) => !value)}>
        {showInspector() ? "Hide Inspector" : "Show Inspector"}
      </button>

      <div {...api().getRootProps()}>
        <div {...api().getPanelProps({ id: "nav" })}>
          <p>Nav</p>
        </div>
        <div {...api().getResizeTriggerProps({ id: "nav:content" })} />
        <div {...api().getPanelProps({ id: "content" })}>
          <p>Content</p>
        </div>
        <Show when={showInspector()}>
          <div {...api().getResizeTriggerProps({ id: "content:inspector" })} />
          <div {...api().getPanelProps({ id: "inspector" })}>
            <p>Inspector</p>
          </div>
        </Show>
      </div>
    </main>
  )
}
