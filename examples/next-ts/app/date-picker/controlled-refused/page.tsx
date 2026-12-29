"use client"

import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/date-picker.css"

export default function Page() {
  const [value, setValue] = useState<datePicker.DateValue[]>([])

  const service = useMachine(datePicker.machine, {
    id: useId(),
    locale: "en-US",
    value,
    // The owner refuses dates before 2025, and clearing
    onValueChange: (details) => details.value[0]?.year >= 2025 && setValue(details.value),
  })

  const api = datePicker.connect(service, normalizeProps)

  return (
    <main className="date-picker">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Start date (2025 or later)</label>
        <div {...api.getControlProps()}>
          <input {...api.getInputProps()} />
        </div>
      </div>
      <output className="date-output">Selected: {api.valueAsString.join(", ") || "-"}</output>
    </main>
  )
}
