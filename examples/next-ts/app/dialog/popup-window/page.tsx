"use client"

import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/react"
import { openPopupWindow } from "@zag-js/shared"
import { useId, useState } from "react"
import { createPortal } from "react-dom"
import "@styles/dialog.css"

interface PopupProps {
  popup: Document
}

function PopupDialog({ popup }: PopupProps) {
  const service = useMachine(dialog.machine, { id: useId(), getRootNode: () => popup })
  const api = dialog.connect(service, normalizeProps)

  return (
    <main>
      <button {...api.getTriggerProps()}>Open dialog</button>
      {api.open && (
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <h2 {...api.getTitleProps()}>Edit profile</h2>
            <input aria-label="Name" />
            <button {...api.getCloseTriggerProps()}>Close</button>
          </div>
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
      {popup && createPortal(<PopupDialog popup={popup} />, popup.body)}
    </main>
  )
}
