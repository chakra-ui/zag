import { createCookieStorage } from "@zag-js/dom-query/storage"
import { normalizeProps, useMachine, useSyncExternalStore } from "@zag-js/preact"
import * as splitter from "@zag-js/splitter"
import { useId, useMemo, useState } from "preact/hooks"
import "@styles/splitter.css"

// A cookie, so a server-rendered app could read it with `layouts.read()`. One entry per set of panels.
const layouts = createCookieStorage<Record<string, number[]>>({ key: "splitter-layouts", defaultValue: {} })

export default function Page() {
  // This app renders only in the browser, so it reads the cookie directly
  const saved = useSyncExternalStore(layouts.subscribe, layouts.get)

  const [showInspector, setShowInspector] = useState(true)

  const panels = useMemo(
    () =>
      [
        { id: "nav", minSize: 20 },
        { id: "content", minSize: 30 },
        showInspector && { id: "inspector", minSize: 20 },
      ].filter(Boolean) as splitter.PanelData[],
    [showInspector],
  )

  const layout = splitter.layout(panels)

  const service = useMachine(splitter.machine, {
    id: useId(),
    panels,
    defaultSize: saved[layout],
    onResizeEnd: (details) => layouts.set({ ...layouts.get(), [layout]: details.size }),
  })

  const api = splitter.connect(service, normalizeProps)

  return (
    <main className="splitter">
      <pre>{JSON.stringify(api.getSizes())}</pre>
      <button onClick={() => setShowInspector((value) => !value)}>
        {showInspector ? "Hide Inspector" : "Show Inspector"}
      </button>

      <div {...api.getRootProps()}>
        <div {...api.getPanelProps({ id: "nav" })}>
          <p>Nav</p>
        </div>
        <div {...api.getResizeTriggerProps({ id: "nav:content" })} />
        <div {...api.getPanelProps({ id: "content" })}>
          <p>Content</p>
        </div>
        {showInspector && (
          <>
            <div {...api.getResizeTriggerProps({ id: "content:inspector" })} />
            <div {...api.getPanelProps({ id: "inspector" })}>
              <p>Inspector</p>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
