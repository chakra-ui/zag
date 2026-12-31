import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/dialog.css"

const fields = Array.from({ length: 20 }, (_, index) => `Field ${index + 1}`)

export default function Page() {
  const id = createUniqueId()
  const service = useMachine(dialog.machine, { id })
  const api = createMemo(() => dialog.connect(service, normalizeProps))

  return (
    <main>
      <button {...api().getTriggerProps()}>Edit profile</button>
      <Show when={api().open}>
        <Portal>
          <div {...api().getBackdropProps()} />
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()} style={{ overflow: "auto", "max-height": "320px" }}>
              <h2 {...api().getTitleProps()}>Edit profile</h2>
              <button {...api().getCloseTriggerProps()}>Close</button>
              <For each={fields}>
                {(field) => (
                  <p>
                    <label>
                      {field} <input />
                    </label>
                  </p>
                )}
              </For>
            </div>
          </div>
        </Portal>
      </Show>
    </main>
  )
}
