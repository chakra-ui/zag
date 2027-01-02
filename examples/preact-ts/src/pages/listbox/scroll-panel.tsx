import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { useId } from "preact/hooks"

const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

export default function Page() {
  const service = useMachine(listbox.machine, {
    id: useId(),
    collection: listbox.collection({ items }),
  })

  const api = listbox.connect(service, normalizeProps)

  return (
    <main className="listbox">
      {/* The list grows past the panel, so the panel scrolls instead of the list */}
      <div className="listbox-panel">
        <p>Something above the list</p>
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Items</label>
          <ul {...api.getContentProps()}>
            {items.map((item) => (
              <li key={item.value} {...api.getItemProps({ item })}>
                <span {...api.getItemTextProps({ item })}>{item.label}</span>
                <span {...api.getItemIndicatorProps({ item })}>✓</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
