import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { openPopupWindow } from "@zag-js/shared"
import { createPortal } from "preact/compat"
import { useId, useState } from "preact/hooks"
import "@styles/menu.css"

interface PopupProps {
  popup: Document
}

function PopupMenu({ popup }: PopupProps) {
  const service = useMachine(menu.machine, { id: useId(), getRootNode: () => popup })
  const api = menu.connect(service, normalizeProps)

  return (
    <main>
      <button {...api.getTriggerProps()}>Actions</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <ul {...api.getListProps()}>
            <li {...api.getItemProps({ value: "edit" })}>Edit</li>
            <li {...api.getItemProps({ value: "copy" })}>Copy</li>
          </ul>
        </div>
      </div>
      <p>Outside</p>
    </main>
  )
}

export default function Page() {
  const [popup, setPopup] = useState<Document | null>(null)

  return (
    <main>
      <p>Rendered into another window, where it keeps working while this page is hidden.</p>
      <button onClick={() => setPopup(openPopupWindow())}>Open popup</button>
      {popup && createPortal(<PopupMenu popup={popup} />, popup.body)}
    </main>
  )
}
