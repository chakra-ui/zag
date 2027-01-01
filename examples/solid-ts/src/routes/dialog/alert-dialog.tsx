import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Show, createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/dialog.css"

export default function Page() {
  const service = useMachine(dialog.machine, { id: createUniqueId(), role: "alertdialog" })
  const api = createMemo(() => dialog.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Delete project</button>
      <Show when={api().open}>
        <Portal>
          <div {...api().getBackdropProps()} />
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()}>
              <h2 {...api().getTitleProps()}>Delete project?</h2>
              <p {...api().getDescriptionProps()}>This removes the project and its files. You can't undo it.</p>
              <button onClick={() => api().setOpen(false)}>Delete</button>
              <button {...api().getCloseTriggerProps()} style={{ position: "static", width: "auto" }}>
                Cancel
              </button>
            </div>
          </div>
        </Portal>
      </Show>
    </main>
  )
}
