import * as menu from "@zag-js/menu"
import { openPopupWindow } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { DelegatedEvents, delegateEvents, Portal } from "solid-js/web"

interface PopupProps {
  popup: Document
}

function PopupMenu(props: PopupProps) {
  const service = useMachine(menu.machine, { id: createUniqueId(), getRootNode: () => props.popup })
  const api = createMemo(() => menu.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Actions</button>
      <div {...api().getPositionerProps()}>
        <ul {...api().getContentProps()}>
          <li {...api().getItemProps({ value: "edit" })}>Edit</li>
          <li {...api().getItemProps({ value: "copy" })}>Copy</li>
        </ul>
      </div>
      <p>Outside</p>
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
            <PopupMenu popup={doc()} />
          </Portal>
        )}
      </Show>
    </main>
  )
}
