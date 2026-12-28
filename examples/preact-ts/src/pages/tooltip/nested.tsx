import { normalizeProps, Portal, useMachine } from "@zag-js/preact"
import * as tooltip from "@zag-js/tooltip"
import type { ComponentProps } from "preact"
import { useId } from "preact/hooks"
import "@styles/tooltip.css"

export default function Page() {
  const rowService = useMachine(tooltip.machine, { id: useId() })
  const downloadService = useMachine(tooltip.machine, { id: useId() })

  const row = tooltip.connect(rowService, normalizeProps)
  const download = tooltip.connect(downloadService, normalizeProps)

  return (
    <main className="tooltip">
      <div className="root">
        <div
          role="group"
          aria-label="Report.pdf"
          tabIndex={0}
          style={{ width: 320, padding: 12, display: "flex", justifyContent: "space-between" }}
          {...(row.getTriggerProps() as ComponentProps<"div">)}
        >
          Report.pdf
          <button {...download.getTriggerProps()}>Download</button>
          {download.open && (
            <Portal>
              <div {...download.getPositionerProps()}>
                <div className="tooltip-content" {...download.getContentProps()}>
                  Save a copy
                </div>
              </div>
            </Portal>
          )}
        </div>
        <button>Share</button>
        {row.open && (
          <Portal>
            <div {...row.getPositionerProps()}>
              <div className="tooltip-content" {...row.getContentProps()}>
                Edited yesterday
              </div>
            </div>
          </Portal>
        )}
      </div>
    </main>
  )
}
