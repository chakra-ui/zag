"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId, useState } from "react"
import "@styles/scroll-picker.css"

const collection = scrollPicker.collection({
  items: ["React", "Vue", "Svelte", "Solid", "Preact", "Lit"],
})

export default function Page() {
  const [value, setValue] = useState<string | null>("Vue")

  const service = useMachine(scrollPicker.machine, {
    id: useId(),
    collection,
    value,
    // The owner refuses Svelte
    onValueChange: (details) => details.value !== "Svelte" && setValue(details.value),
  })

  const api = scrollPicker.connect(service, normalizeProps)

  return (
    <main className="scroll-picker">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Framework</label>
        <div {...api.getControlProps()}>
          <div {...api.getViewportProps()}>
            {collection.items.map((item) => (
              <div key={item} {...api.getItemProps({ item })}>
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div {...api.getIndicatorProps()} />
        </div>
        <input {...api.getHiddenInputProps()} />
      </div>
      <output>value: {value} (Svelte is refused)</output>
    </main>
  )
}
