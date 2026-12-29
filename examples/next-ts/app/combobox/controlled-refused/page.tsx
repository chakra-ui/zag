"use client"

import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/combobox.css"

const collection = combobox.collection({
  items: [
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "vue", label: "Vue" },
  ],
})

export default function Page() {
  const [value, setValue] = useState(["react"])

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection,
    value,
    // The owner refuses Vue, and clearing
    onValueChange: (details) => details.value.length > 0 && details.value[0] !== "vue" && setValue(details.value),
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <main className="combobox">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Framework (Vue is refused)</label>
        <div {...api.getControlProps()}>
          <input {...api.getInputProps()} />
          <button {...api.getTriggerProps()}>▼</button>
          <button {...api.getClearTriggerProps()}>✕</button>
        </div>
      </div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getListProps()}>
            {collection.items.map((item) => (
              <div key={item.value} {...api.getItemProps({ item })}>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <output>value: {value.join(", ")}</output>
    </main>
  )
}
