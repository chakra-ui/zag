"use client"

import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/react"
import { openPopupWindow } from "@zag-js/shared"
import { useId, useState } from "react"
import { createPortal } from "react-dom"
import "@styles/select.css"

const collection = select.collection({ items: ["Apple", "Banana", "Cherry"] })

interface PopupProps {
  popup: Document
}

function PopupSelect({ popup }: PopupProps) {
  const service = useMachine(select.machine, { id: useId(), collection, getRootNode: () => popup })
  const api = select.connect(service, normalizeProps)

  return (
    <main>
      <label {...api.getLabelProps()}>Fruit</label>
      <button {...api.getTriggerProps()}>{api.valueAsString || "Pick a fruit"}</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <ul {...api.getListProps()}>
            {collection.items.map((item) => (
              <li key={item} {...api.getItemProps({ item })}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}

export default function Page() {
  const [popup, setPopup] = useState<Document | null>(null)

  return (
    <main>
      <p>Rendered into another window, where it keeps working while this page is hidden.</p>
      <button onClick={() => setPopup(openPopupWindow())}>Open popup</button>
      {popup && createPortal(<PopupSelect popup={popup} />, popup.body)}
    </main>
  )
}
