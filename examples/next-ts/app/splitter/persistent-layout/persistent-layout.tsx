"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as splitter from "@zag-js/splitter"
import { useId, useMemo, useState, useSyncExternalStore } from "react"
import "@styles/splitter.css"
import { layouts, type Layouts } from "./layouts"

export function PersistentLayout(props: { initial: Layouts }) {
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

  const saved = useSyncExternalStore(layouts.subscribe, layouts.get, () => props.initial)
  const layout = splitter.layout(panels)

  const service = useMachine(splitter.machine, {
    id: useId(),
    panels,
    defaultSize: saved[layout],
    onResizeEnd: ({ size }) => layouts.set({ ...layouts.get(), [layout]: size }),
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
