import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tooltip from "@zag-js/tooltip"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/dialog.css"
import "@styles/tooltip.css"

export default function Page() {
  const [open, setOpen] = createSignal(false)
  const [keepOpen, setKeepOpen] = createSignal(false)
  const [showTrigger, setShowTrigger] = createSignal(true)
  const [changes, setChanges] = createSignal<string[]>([])

  const dialogService = useMachine(dialog.machine, { id: createUniqueId() })
  const tooltipService = useMachine(tooltip.machine, {
    id: createUniqueId(),
    get open() {
      return open()
    },
    onOpenChange(details) {
      setChanges((prev) => [...prev, details.open ? "opened" : "closed"])
      setOpen(details.open || keepOpen())
    },
  })

  const dialogApi = createMemo(() => dialog.connect(dialogService, normalizeProps))
  const tooltipApi = createMemo(() => tooltip.connect(tooltipService, normalizeProps))

  return (
    <main class="tooltip">
      <button {...dialogApi().getTriggerProps()}>Open dialog</button>
      <Show when={dialogApi().open}>
        <Portal>
          <div {...dialogApi().getBackdropProps()} />
          <div {...dialogApi().getPositionerProps()}>
            <div {...dialogApi().getContentProps()}>
              <h2 {...dialogApi().getTitleProps()}>Edit profile</h2>
              <label>
                <input type="checkbox" checked={keepOpen()} onChange={(e) => setKeepOpen(e.currentTarget.checked)} />
                Keep open
              </label>
              <Show when={showTrigger()}>
                <button {...tooltipApi().getTriggerProps()}>Hover me</button>
              </Show>
              <button onClick={() => setShowTrigger(false)}>Remove trigger</button>
              <output aria-label="Changes">{changes().join(", ")}</output>
            </div>
          </div>
        </Portal>
      </Show>
      <Show when={tooltipApi().open}>
        <Portal>
          <div {...tooltipApi().getPositionerProps()}>
            <div class="tooltip-content" {...tooltipApi().getContentProps()}>
              Tooltip
            </div>
          </div>
        </Portal>
      </Show>
    </main>
  )
}
