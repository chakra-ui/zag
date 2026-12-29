"use client"

import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/date-input.css"

export default function Page() {
  const [value, setValue] = useState<dateInput.DateValue[]>([dateInput.parse("2025-06-15")])

  const service = useMachine(dateInput.machine, {
    id: useId(),
    locale: "en-US",
    value,
    // The owner refuses December
    onValueChange: (details) => details.value[0]?.month !== 12 && setValue(details.value),
  })

  const api = dateInput.connect(service, normalizeProps)

  return (
    <main className="date-input">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Date (not in December)</label>
        <div {...api.getControlProps()}>
          <div {...api.getSegmentGroupProps()}>
            {api.getSegments().map((segment, i) => (
              <span key={i} {...api.getSegmentProps({ segment })}>
                {segment.text}
              </span>
            ))}
          </div>
        </div>
        <input {...api.getHiddenInputProps()} />
      </div>
      <output className="date-output">Selected: {api.valueAsString.join(", ") || "-"}</output>
    </main>
  )
}
