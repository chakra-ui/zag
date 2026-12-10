"use client"

import { serializeForm } from "@zag-js/dom-query/form"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/radio-group.css"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
]

export default function Page() {
  const [plan, setPlan] = useState<string | null>("free")
  const [output, setOutput] = useState<string | null>(null)

  const service = useMachine(radio.machine, {
    id: useId(),
    name: "plan",
    value: plan,
    onValueChange: (details) => setPlan(details.value),
  })
  const api = radio.connect(service, normalizeProps)

  return (
    <main>
      <div className="radio-form">
        <p className="hint">State lives in the parent; the group reports changes.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <div {...api.getRootProps()}>
            <span {...api.getLabelProps()}>Plan</span>
            {plans.map((item) => (
              <label key={item.value} {...api.getItemProps({ value: item.value })}>
                <div {...api.getItemControlProps({ value: item.value })} />
                <span {...api.getItemTextProps({ value: item.value })}>{item.label}</span>
                <input {...api.getItemHiddenInputProps({ value: item.value })} />
              </label>
            ))}
          </div>
          <div className="actions">
            <button type="button" onClick={() => setPlan("enterprise")}>
              Set Enterprise from outside
            </button>
            <button type="submit">Save plan</button>
          </div>
        </form>
        <p className="hint">plan: {String(plan)}</p>
        {output && (
          <pre className="output" data-testid="form-output">
            {output}
          </pre>
        )}
      </div>
    </main>
  )
}
