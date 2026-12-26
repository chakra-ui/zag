import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/listbox.css"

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
  const service = useMachine(listbox.machine, () => ({
    id,
    collection: listbox.collection({ items, isItemDisabled: (item) => soldOut().includes(item.value) }),
    selectionMode: "multiple" as const,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  }))

  const api = createMemo(() => listbox.connect(service, normalizeProps))

  return (
    <main class="listbox">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Fruits</label>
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
    </main>
  )
}
