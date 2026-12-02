import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tooltip from "@zag-js/tooltip"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import type { JSX } from "@solidjs/web"
import { Portal } from "@solidjs/web"
import "@styles/tooltip.css"

interface TooltipProps {
  children: JSX.Element
  closeOnPointerDown?: boolean
}

function Tooltip(props: TooltipProps) {
  const id = createUniqueId()
  const service = useMachine(tooltip.machine, (): tooltip.Props => ({
    id,
    positioning: { placement: "right" },
    openDelay: 100,
    closeDelay: 100,
    closeOnPointerDown: props.closeOnPointerDown,
  }))

  const api = createMemo(() => tooltip.connect(service, normalizeProps))

  return (
    <>
      <button {...api().getTriggerProps()}>{props.children}</button>
      <Portal>
        <Show when={api().open}>
          <div {...api().getPositionerProps()}>
            <div class="tooltip-content" {...api().getContentProps()}>
              <div {...api().getArrowProps()}>
                <div {...api().getArrowTipProps()} />
              </div>
              Tooltip
            </div>
          </div>
        </Show>
      </Portal>
    </>
  )
}

const items = Array.from({ length: 100 }, (_, idx) => idx)

export default function Page() {
  return (
    <main>
      <div class="root">
        <h2>Tooltip Scroll Hover Test</h2>
        <p>Hover over items, then scroll to see tooltips appear when cursor lands on items</p>
        <div
          style={{
            height: "400px",
            overflow: "auto",
            border: "1px solid #ccc",
            padding: "10px",
            "margin-top": "20px",
          }}
        >
          <For keyed={false} each={items}>
            {(idx) => (
              <div style={{ padding: "10px", "border-bottom": "1px solid #eee" }}>
                <Tooltip closeOnPointerDown={true}>item {idx()}</Tooltip>
              </div>
            )}
          </For>
        </div>
      </div>
    </main>
  )
}
