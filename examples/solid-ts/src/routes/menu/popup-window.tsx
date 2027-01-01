import * as menu from "@zag-js/menu"
import { openPopupWindow } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/menu.css"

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
        <div {...api().getContentProps()}>
          <ul {...api().getListProps()}>
            <li {...api().getItemProps({ value: "edit" })}>Edit</li>
            <li {...api().getItemProps({ value: "copy" })}>Copy</li>
          </ul>
        </div>
      </div>
      <p>Outside</p>
    </main>
  )
}

export default function Page() {
  const [popup, setPopup] = createSignal<Document | null>(null)

  return (
    <main>
      <p>Rendered into another window, where it keeps working while this page is hidden.</p>
      <button onClick={() => setPopup(openPopupWindow())}>Open popup</button>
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
