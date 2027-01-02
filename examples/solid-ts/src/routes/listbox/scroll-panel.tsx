import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createUniqueId } from "solid-js"

const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

export default function Page() {
  const id = createUniqueId()
  const service = useMachine(listbox.machine, () => ({
    id,
    collection: listbox.collection({ items }),
  }))

  const api = createMemo(() => listbox.connect(service, normalizeProps))

  return (
    <main class="listbox">
      {/* The list grows past the panel, so the panel scrolls instead of the list */}
      <div class="listbox-panel">
        <p>Something above the list</p>
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Items</label>
          <ul {...api().getContentProps()}>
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
