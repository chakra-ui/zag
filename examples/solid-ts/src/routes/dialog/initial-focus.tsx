import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Show, createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { XIcon } from "lucide-solid"
import "@styles/dialog.css"

export default function Page() {
  let inputRef: HTMLInputElement | undefined
  const service = useMachine(dialog.machine, {
    id: createUniqueId(),
    initialFocusEl: () => inputRef ?? null,
  })
  const api = createMemo(() => dialog.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Open dialog</button>
      <Show when={api().open}>
        <Portal>
          <div {...api().getBackdropProps()} />
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()}>
              <button {...api().getCloseTriggerProps()}>
                <XIcon />
              </button>
              <h2 {...api().getTitleProps()}>Edit profile</h2>
              <p {...api().getDescriptionProps()}>The name input receives focus via initialFocusEl.</p>
              <input ref={inputRef} placeholder="Enter name..." />
              <button>Save</button>
            </div>
          </div>
        </Portal>
      </Show>
    </main>
  )
}
