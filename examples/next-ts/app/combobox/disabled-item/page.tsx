"use client"

import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/combobox.css"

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

  const [submitCount, setSubmitCount] = useState(0)

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: combobox.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <main className="combobox">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitCount((count) => count + 1)
        }}
      >
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Fruits</label>
          <div {...api.getControlProps()}>
            <input {...api.getInputProps()} />
            <button {...api.getTriggerProps()}>▼</button>
          </div>
        </div>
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
        <button type="submit">Submit</button>
      </form>
      <p>
        Submitted: <output data-testid="submit-count">{submitCount}</output>
      </p>
    </main>
  )
}
