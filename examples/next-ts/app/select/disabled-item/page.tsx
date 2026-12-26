"use client"

import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { useId, useState } from "react"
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
  const [soldOut, setSoldOut] = useState(["banana"])

  const service = useMachine(select.machine, {
    id: useId(),
    collection: select.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  })

  const api = select.connect(service, normalizeProps)

  return (
    <main className="select">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Fruits</label>
        <div {...api.getControlProps()}>
          <button {...api.getTriggerProps()}>
            <span {...api.getValueTextProps()}>{api.valueAsString || "Select fruits"}</span>
            <span {...api.getIndicatorProps()}>▼</span>
          </button>
        </div>
        <Portal>
          <div {...api.getPositionerProps()}>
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
        </Portal>
      </div>
    </main>
  )
}
