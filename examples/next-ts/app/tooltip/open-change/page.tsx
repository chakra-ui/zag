"use client"

import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useId, useState } from "react"
import "@styles/tooltip.css"

export default function Page() {
  const [showTrigger, setShowTrigger] = useState(true)
  const [changes, setChanges] = useState<string[]>([])

  const service = useMachine(tooltip.machine, {
    id: useId(),
    onOpenChange: ({ open }) => setChanges((prev) => [...prev, open ? "opened" : "closed"]),
  })

  const api = tooltip.connect(service, normalizeProps)

  return (
    <main className="tooltip">
      <div className="root">
        {showTrigger && <button {...api.getTriggerProps()}>Hover me</button>}
        <button onClick={() => setShowTrigger(false)}>Remove trigger</button>
        <output aria-label="Changes">{changes.join(", ")}</output>
        {api.open && (
          <Portal>
            <div {...api.getPositionerProps()}>
              <div className="tooltip-content" {...api.getContentProps()}>
                Tooltip
              </div>
            </div>
          </Portal>
        )}
      </div>
    </main>
  )
}
