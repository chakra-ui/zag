import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import "@styles/select.css"

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Grape", value: "grape" },
  { label: "Mango", value: "mango" },
]

export default function Page() {
  // Banana is sold out from the start, Grape sells out while it's highlighted
  const [soldOut, setSoldOut] = createSignal(["banana"])

  const id = createUniqueId()
  const service = useMachine(select.machine, () => ({
    id,
    collection: select.collection({ items, isItemDisabled: (item) => soldOut().includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  }))

  const api = createMemo(() => select.connect(service, normalizeProps))

  return (
    <main class="select">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Fruits</label>
        <div {...api().getControlProps()}>
          <button {...api().getTriggerProps()}>
            <span {...api().getValueTextProps()}>{api().valueAsString || "Select fruits"}</span>
            <span {...api().getIndicatorProps()}>▼</span>
          </button>
        </div>
        <Portal>
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()}>
              <ul {...api().getListProps()}>
                <For each={items}>
                  {(item) => (
                    <li {...api().getItemProps({ item })}>
                      <span {...api().getItemTextProps({ item })}>{item.label}</span>
                      <span {...api().getItemIndicatorProps({ item })}>✓</span>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          </div>
        </Portal>
      </div>
    </main>
  )
}
