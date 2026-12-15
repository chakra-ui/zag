import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { ReactNode, useId } from "react"

function Tooltip(props: { id: string; children: ReactNode }) {
  const service = useMachine(tooltip.machine, { id: useId(), openDelay: 0, closeDelay: 0 })
  const api = tooltip.connect(service, normalizeProps)

  return (
    <>
      <button data-testid={`${props.id}-trigger`} {...api.getTriggerProps()}>
        {props.children}
      </button>
      <Portal>
        {api.open && (
          <div {...api.getPositionerProps()}>
            <div className="tooltip-content" data-testid={`${props.id}-tooltip`} {...api.getContentProps()}>
              Tooltip
            </div>
          </div>
        )}
      </Portal>
    </>
  )
}

const items = Array.from({ length: 50 }, (_, idx) => (
  <div key={idx} style={{ padding: "10px" }}>
    item {idx}
  </div>
))

export default function Page() {
  return (
    <main>
      <div className="root" style={{ display: "flex", gap: "20px" }}>
        <div>
          <Tooltip id="outside">Outside</Tooltip>
        </div>
        <div data-testid="sibling-scroller" style={{ height: "200px", overflow: "auto", border: "1px solid #ccc" }}>
          {items}
        </div>
        <div data-testid="ancestor-scroller" style={{ height: "200px", overflow: "auto", border: "1px solid #ccc" }}>
          <Tooltip id="inside">Inside</Tooltip>
          {items}
        </div>
      </div>
    </main>
  )
}
