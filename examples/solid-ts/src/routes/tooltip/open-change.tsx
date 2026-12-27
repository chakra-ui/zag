import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tooltip from "@zag-js/tooltip"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/tooltip.css"

export default function Page() {
  const [showTrigger, setShowTrigger] = createSignal(true)
  const [changes, setChanges] = createSignal<string[]>([])

  const service = useMachine(tooltip.machine, {
    id: createUniqueId(),
    onOpenChange: ({ open }) => setChanges((prev) => [...prev, open ? "opened" : "closed"]),
  })

  const api = createMemo(() => tooltip.connect(service, normalizeProps))

  return (
    <main class="tooltip">
      <div class="root">
        <Show when={showTrigger()}>
          <button {...api().getTriggerProps()}>Hover me</button>
        </Show>
        <button onClick={() => setShowTrigger(false)}>Remove trigger</button>
        <output aria-label="Changes">{changes().join(", ")}</output>
        <Show when={api().open}>
          <Portal>
            <div {...api().getPositionerProps()}>
              <div class="tooltip-content" {...api().getContentProps()}>
                Tooltip
              </div>
            </div>
          </Portal>
        </Show>
      </div>
    </main>
  )
}
