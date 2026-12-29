"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { useId, useState } from "react"
import "@styles/select.css"

const collection = select.collection({
  items: [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ],
})

export default function Page() {
  const [value, setValue] = useState(["free"])

  const service = useMachine(select.machine, {
    id: useId(),
    name: "plan",
    collection,
    value,
    // Enterprise needs a sales call: the owner refuses it
    onValueChange: (details) => details.value[0] !== "enterprise" && setValue(details.value),
  })

  const api = select.connect(service, normalizeProps)

  return (
    <main className="select">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Plan (Enterprise is refused)</label>
        <div {...api.getControlProps()}>
          <button {...api.getTriggerProps()}>
            <span>{api.valueAsString || "Select plan"}</span>
          </button>
        </div>
        <select {...api.getHiddenSelectProps()}>
          {collection.items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <ul {...api.getListProps()}>
            {collection.items.map((item) => (
              <li key={item.value} {...api.getItemProps({ item })}>
                <span {...api.getItemTextProps({ item })}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <output>value: {value.join(", ")}</output>
    </main>
  )
}
