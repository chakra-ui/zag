import * as scrollArea from "@zag-js/scroll-area"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createUniqueId, For, Show } from "solid-js"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/scroll-area.css"

export default function Page() {
  const service = useMachine(scrollArea.machine, {
    id: createUniqueId(),
  })

  const api = createMemo(() => scrollArea.connect(service, normalizeProps))

  return (
    <>
      <main class="scroll-area">
        <div {...api().getRootProps()}>
          <div {...api().getViewportProps()}>
            <div {...mergeProps(api().getContentProps(), { style: { "min-width": "800px" } })}>
              <For each={Array.from({ length: 100 })}>{(_, index) => <div>{index()}</div>}</For>
            </div>
          </div>
          <Show when={api().hasOverflowY}>
            <div {...api().getScrollbarProps({ orientation: "vertical" })}>
              <div {...api().getThumbProps({ orientation: "vertical" })} />
            </div>
          </Show>
          <Show when={api().hasOverflowX}>
            <div {...api().getScrollbarProps({ orientation: "horizontal" })}>
              <div {...api().getThumbProps({ orientation: "horizontal" })} />
            </div>
          </Show>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
