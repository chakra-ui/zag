import * as dialog from "@zag-js/dialog"
import { openPopupWindow } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { DelegatedEvents, delegateEvents, Portal } from "solid-js/web"

interface PopupProps {
  popup: Document
}

function PopupDialog(props: PopupProps) {
  const service = useMachine(dialog.machine, { id: createUniqueId(), getRootNode: () => props.popup })
  const api = createMemo(() => dialog.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Open dialog</button>
      <Show when={api().open}>
        <div {...api().getPositionerProps()}>
          <div {...api().getContentProps()}>
            <h2 {...api().getTitleProps()}>Edit profile</h2>
            <input aria-label="Name" />
            <button {...api().getCloseTriggerProps()}>Close</button>
          </div>
        </div>
      </Show>
    </main>
  )
}

export default function Page() {
  const [popup, setPopup] = createSignal<Document | null>(null)

  const openPopup = () => {
    const doc = openPopupWindow()
    // Solid handles most events on the page's document, which the popup's events don't reach
    if (doc) delegateEvents([...DelegatedEvents], doc)
    setPopup(doc)
  }

  return (
    <main>
      <p>Rendered into another window, where it keeps working while this page is hidden.</p>
      <button onClick={openPopup}>Open popup</button>
      <Show when={popup()}>
        {(doc) => (
          <Portal mount={doc().body}>
            <PopupDialog popup={doc()} />
          </Portal>
        )}
      </Show>
    </main>
  )
}
