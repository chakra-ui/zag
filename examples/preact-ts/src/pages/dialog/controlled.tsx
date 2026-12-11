import * as dialog from "@zag-js/dialog"
import "@styles/dialog.css"
import { normalizeProps, Portal, useMachine } from "@zag-js/preact"
import { XIcon } from "lucide-preact"
import { useState, useId } from "preact/hooks"

export default function Dialog() {
  const [open, setOpen] = useState(false)

  const id = useId()
  const service = useMachine(dialog.machine, {
    id,
    open,
    onOpenChange(details) {
      setOpen(details.open)
    },
  })
  const api = dialog.connect(service, normalizeProps)

  return (
    <div>
      <button onClick={() => setOpen(!open)}>Open Dialog</button>
      <p>state - isOpen: {String(open)}</p>
      <p>machine - isOpen: {String(api.open)}</p>
      {api.open && (
        <Portal>
          <div {...api.getBackdropProps()} />
          <div {...api.getPositionerProps()}>
            <div {...api.getContentProps()}>
              <h2 {...api.getTitleProps()}>Edit profile</h2>
              <p {...api.getDescriptionProps()}>Make changes to your profile here. Click save when you are done.</p>
              <div>
                <input placeholder="Enter name..." />
                <button>Save</button>
              </div>
              <button {...api.getCloseTriggerProps()}>
                <XIcon />
              </button>
            </div>
          </div>
        </Portal>
      )}
    </div>
  )
}
