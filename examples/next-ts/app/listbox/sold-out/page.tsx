"use client"

import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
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
  const [soldOut, setSoldOut] = useState(["banana"])

  const service = useMachine(listbox.machine, {
    id: useId(),
    collection: listbox.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    selectionMode: "multiple",
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  })

  const api = listbox.connect(service, normalizeProps)

  return (
    <main className="listbox">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Fruits</label>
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
    </main>
  )
}
