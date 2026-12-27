import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { Presence } from "~/components/presence"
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
    <main>
      <button onClick={() => setOpen(!open())}>Delayed open</button>
      <p>state - isOpen: {String(open())}</p>
      <p>machine - isOpen: {String(api().open)}</p>
      <Portal>
        <Presence {...api().getBackdropProps()} />
        <div {...api().getPositionerProps()}>
          <Presence {...api().getContentProps()}>
            <h2 {...api().getTitleProps()}>Edit profile</h2>
            <p {...api().getDescriptionProps()}>Make changes to your profile here. Click save when you are done.</p>
            <button
              onClick={() => {
                setTimeout(() => {
                  api().setOpen(false)
                }, 2000)
              }}
            >
              Delayed close
            </button>
            <button {...api().getCloseTriggerProps()}>
              <XIcon />
            </button>
          </Presence>
        </div>
      </Portal>
    </main>
  )
}
