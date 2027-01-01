import * as tooltip from "@zag-js/tooltip"
import { openPopupWindow } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/tooltip.css"

interface PopupProps {
  popup: Document
}

function PopupTooltip(props: PopupProps) {
  const service = useMachine(tooltip.machine, { id: createUniqueId(), getRootNode: () => props.popup })
  const api = createMemo(() => tooltip.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Hover me</button>
      <Show when={api().open}>
        <div {...api().getPositionerProps()}>
          <div {...api().getContentProps()}>Tooltip</div>
        </div>
      </Show>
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
            <PopupTooltip popup={doc()} />
          </Portal>
        )}
      </Show>
    </main>
  )
}
