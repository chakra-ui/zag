"use client"

import * as tooltip from "@zag-js/tooltip"
import { normalizeProps, useMachine } from "@zag-js/react"
import { openPopupWindow } from "@zag-js/shared"
import { useId, useState } from "react"
import { createPortal } from "react-dom"
import "@styles/tooltip.css"

interface PopupProps {
  popup: Document
}

function PopupTooltip({ popup }: PopupProps) {
  const service = useMachine(tooltip.machine, { id: useId(), getRootNode: () => popup })
  const api = tooltip.connect(service, normalizeProps)

  return (
    <main>
      <button {...api.getTriggerProps()}>Hover me</button>
      {api.open && (
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>Tooltip</div>
        </div>
      )}
    </main>
  )
}

export default function Page() {
  const [popup, setPopup] = useState<Document | null>(null)

  return (
    <main>
      <p>Rendered into another window, where it keeps working while this page is hidden.</p>
      <button onClick={() => setPopup(openPopupWindow())}>Open popup</button>
      {popup && createPortal(<PopupTooltip popup={popup} />, popup.body)}
    </main>
  )
}
