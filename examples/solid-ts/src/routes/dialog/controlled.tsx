import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Show, createMemo, createSignal, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { XIcon } from "lucide-solid"
import "@styles/dialog.css"

export default function Page() {
  const [open, setOpen] = createSignal(false)

  const id = createUniqueId()
  const service = useMachine(dialog.machine, () => ({
    id,
    open: open(),
    onOpenChange(details) {
      setOpen(details.open)
    },
  }))

  const api = createMemo(() => dialog.connect(service, normalizeProps))

  return (
    <div>
      <button onClick={() => setOpen(!open())}>Open Dialog</button>
      <p>state - isOpen: {String(open())}</p>
      <p>machine - isOpen: {String(api().open)}</p>
      <Show when={api().open}>
        <Portal>
          <div {...api().getBackdropProps()} />
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()}>
              <h2 {...api().getTitleProps()}>Edit profile</h2>
              <p {...api().getDescriptionProps()}>Make changes to your profile here. Click save when you are done.</p>
              <div>
                <input placeholder="Enter name..." />
                <button>Save</button>
              </div>
              <button {...api().getCloseTriggerProps()}>
                <XIcon />
              </button>
            </div>
          </div>
        </Portal>
      </Show>
    </div>
  )
}
