import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tooltip from "@zag-js/tooltip"
import { createMemo, createUniqueId, Show } from "solid-js"
import { Portal, type JSX } from "@solidjs/web"
import "@styles/tooltip.css"

export default function Page() {
  const rowService = useMachine(tooltip.machine, { id: createUniqueId() })
  const downloadService = useMachine(tooltip.machine, { id: createUniqueId() })

  const row = createMemo(() => tooltip.connect(rowService, normalizeProps))
  const download = createMemo(() => tooltip.connect(downloadService, normalizeProps))

  return (
    <main class="tooltip">
      <div class="root">
        <div
          role="group"
          aria-label="Report.pdf"
          tabindex={0}
          style={{ width: "320px", padding: "12px", display: "flex", "justify-content": "space-between" }}
          {...(row().getTriggerProps() as JSX.HTMLAttributes<HTMLDivElement>)}
        >
          Report.pdf
          <button {...download().getTriggerProps()}>Download</button>
          <Show when={download().open}>
            <Portal>
              <div {...download().getPositionerProps()}>
                <div class="tooltip-content" {...download().getContentProps()}>
                  Save a copy
                </div>
              </div>
            </Portal>
          </Show>
        </div>
        <button>Share</button>
        <Show when={row().open}>
          <Portal>
            <div {...row().getPositionerProps()}>
              <div class="tooltip-content" {...row().getContentProps()}>
                Edited yesterday
              </div>
            </div>
          </Portal>
        </Show>
      </div>
    </main>
  )
}
