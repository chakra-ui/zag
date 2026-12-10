"use client"

import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import { useId, useState } from "react"
import "@styles/switch.css"

export default function Page() {
  const [checked, setChecked] = useState(false)
  const [output, setOutput] = useState<string | null>(null)

  const service = useMachine(zagSwitch.machine, {
    id: useId(),
    name: "notifications",
    checked,
    onCheckedChange: (details) => setChecked(details.checked),
  })
  const api = zagSwitch.connect(service, normalizeProps)

  return (
    <main>
      <div className="switch-form">
        <p className="hint">State lives in the parent; the switch reports changes.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <label {...api.getRootProps()}>
            <input {...api.getHiddenInputProps()} />
            <span {...api.getControlProps()}>
              <span {...api.getThumbProps()} />
            </span>
            <span {...api.getLabelProps()}>Notifications</span>
          </label>
          <div className="actions">
            <button type="button" onClick={() => setChecked((value) => !value)}>
              Toggle from outside
            </button>
            <button type="submit">Save</button>
          </div>
        </form>
        <p className="hint">checked: {String(checked)}</p>
        {output && (
          <pre className="output" data-testid="form-output">
            {output}
          </pre>
        )}
      </div>
    </main>
  )
}
