"use client"

import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import "@styles/listbox.css"

const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

const collection = listbox.collection({ items })

export default function Page() {
  const service = useMachine(listbox.machine, {
    collection,
    id: useId(),
  })

  const api = listbox.connect(service, normalizeProps)

  return (
    <main className="listbox">
      {/* The list grows past the panel, so the panel scrolls instead of the list */}
      <div className="listbox-panel">
        <p>Something above the list</p>
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Items</label>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              {items.map((item) => (
                <li key={item.value} {...api.getItemProps({ item })}>
                  <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  <span {...api.getItemIndicatorProps({ item })}>✓</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
