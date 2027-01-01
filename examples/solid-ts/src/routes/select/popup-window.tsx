import * as select from "@zag-js/select"
import { openPopupWindow } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import { DelegatedEvents, delegateEvents, Portal } from "solid-js/web"

const collection = select.collection({ items: ["Apple", "Banana", "Cherry"] })

interface PopupProps {
  popup: Document
}

function PopupSelect(props: PopupProps) {
  const service = useMachine(select.machine, { id: createUniqueId(), collection, getRootNode: () => props.popup })
  const api = createMemo(() => select.connect(service, normalizeProps))

  return (
    <main>
      <label {...api().getLabelProps()}>Fruit</label>
      <button {...api().getTriggerProps()}>{api().valueAsString || "Pick a fruit"}</button>
      <div {...api().getPositionerProps()}>
        <ul {...api().getContentProps()}>
          <For each={collection.items}>{(item) => <li {...api().getItemProps({ item })}>{item}</li>}</For>
        </ul>
      </div>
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
            <PopupSelect popup={doc()} />
          </Portal>
        )}
      </Show>
    </main>
  )
}
