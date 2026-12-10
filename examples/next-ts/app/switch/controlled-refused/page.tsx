"use client"

import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import { useId, useState } from "react"
import "@styles/switch.css"

interface SwitchProps {
  name: string
  label: string
  checked: boolean
  onRequest: (checked: boolean) => void
}

function ControlledSwitch(props: SwitchProps) {
  const service = useMachine(zagSwitch.machine, {
    id: useId(),
    name: props.name,
    checked: props.checked,
    onCheckedChange: (details) => props.onRequest(details.checked),
  })
  const api = zagSwitch.connect(service, normalizeProps)

  return (
    <label {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>{props.label}</span>
    </label>
  )
}

export default function Page() {
  // Can be turned on, never off
  const [twoFactor, setTwoFactor] = useState(false)
  // Not on this plan: turning it on is refused
  const beta = false
  const [output, setOutput] = useState<string | null>(null)

  return (
    <main>
      <div className="switch-form">
        <p className="hint">Two-factor can't be turned off once on. Beta features aren't on this plan.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <ControlledSwitch
            name="twoFactor"
            label="Two-factor authentication"
            checked={twoFactor}
            onRequest={(checked) => checked && setTwoFactor(true)}
          />
          <ControlledSwitch name="beta" label="Beta features" checked={beta} onRequest={() => {}} />
          <div className="actions">
            <button type="submit">Save</button>
          </div>
        </form>
        <p className="hint">
          twoFactor: {String(twoFactor)}, beta: {String(beta)}
        </p>
        {output && (
          <pre className="output" data-testid="form-output">
            {output}
          </pre>
        )}
      </div>
    </main>
  )
}
