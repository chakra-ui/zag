"use client"

import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useId, useState } from "react"
import "@styles/dialog.css"
import "@styles/tooltip.css"

export default function Page() {
  const [open, setOpen] = useState(false)
  const [keepOpen, setKeepOpen] = useState(false)
  const [showTrigger, setShowTrigger] = useState(true)
  const [changes, setChanges] = useState<string[]>([])

  const dialogService = useMachine(dialog.machine, { id: useId() })
  const tooltipService = useMachine(tooltip.machine, {
    id: useId(),
    open,
    onOpenChange(details) {
      setChanges((prev) => [...prev, details.open ? "opened" : "closed"])
      setOpen(details.open || keepOpen)
    },
  })

  const dialogApi = dialog.connect(dialogService, normalizeProps)
  const tooltipApi = tooltip.connect(tooltipService, normalizeProps)

  return (
    <main className="tooltip">
      <button {...dialogApi.getTriggerProps()}>Open dialog</button>
      {dialogApi.open && (
        <Portal>
          <div {...dialogApi.getBackdropProps()} />
          <div {...dialogApi.getPositionerProps()}>
            <div {...dialogApi.getContentProps()}>
              <h2 {...dialogApi.getTitleProps()}>Edit profile</h2>
              <label>
                <input type="checkbox" checked={keepOpen} onChange={(e) => setKeepOpen(e.currentTarget.checked)} />
                Keep open
              </label>
              {showTrigger && <button {...tooltipApi.getTriggerProps()}>Hover me</button>}
              <button onClick={() => setShowTrigger(false)}>Remove trigger</button>
              <output aria-label="Changes">{changes.join(", ")}</output>
            </div>
          </div>
        </Portal>
      )}
      {tooltipApi.open && (
        <Portal>
          <div {...tooltipApi.getPositionerProps()}>
            <div className="tooltip-content" {...tooltipApi.getContentProps()}>
              Tooltip
            </div>
          </div>
        </Portal>
      )}
    </main>
  )
}
