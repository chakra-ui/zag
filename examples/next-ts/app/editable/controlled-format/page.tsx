"use client"

import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/editable.css"

interface FieldProps {
  name: string
  format: (value: string) => string
}

function Field(props: FieldProps) {
  const [value, setValue] = useState("abc")

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => value,
    onCommit(details) {
      setValue(props.format(details.text))
    },
  })

  const api = editable.connect(service, normalizeProps)

  return (
    <div data-testid={props.name}>
      <div>
        <input data-testid="input" {...api.getInputProps()} aria-label={props.name} />
        <span data-testid="preview" {...api.getPreviewProps()}>
          {value}
        </span>
      </div>
      <output data-testid="value">{value}</output>
    </div>
  )
}

export default function Page() {
  return (
    <main className="editable">
      <Field name="no-digits" format={(value) => value.replace(/\d/g, "")} />
      <Field name="uppercase" format={(value) => value.toUpperCase()} />
    </main>
  )
}
