"use client"

import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId, useState } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/wheel-picker.css"

const sizes = wheelPicker.collection({
  items: [
    { value: "xs", label: "Extra small" },
    { value: "sm", label: "Small" },
    { value: "md", label: "Medium" },
    { value: "lg", label: "Large" },
    { value: "xl", label: "Extra large" },
  ],
})

export default function Page() {
  const [formData, setFormData] = useState<Record<string, unknown>>({ size: "md" })
  const [disabled, setDisabled] = useState(false)

  const service = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: sizes,
    defaultValue: "md",
    name: "size",
  })

  const api = wheelPicker.connect(service, normalizeProps)

  return (
    <>
      <main className="wheel-picker">
        <form
          className="vstack gap-4"
          onChange={(e) => setFormData(serializeForm(e.currentTarget))}
          onSubmit={(e) => {
            e.preventDefault()
            setFormData(serializeForm(e.currentTarget))
          }}
        >
          <fieldset disabled={disabled}>
            <div {...api.getRootProps()}>
              <label {...api.getLabelProps()}>T-shirt size</label>
              <div {...api.getControlProps()}>
                <div {...api.getViewportProps()}>
                  <div {...api.getItemGroupProps()}>
                    {api.items.map((row) => (
                      <div key={row.index} {...api.getItemProps(row)}>
                        {row.item.label}
                      </div>
                    ))}
                  </div>
                </div>
                <div {...api.getHighlightProps()} />
              </div>
              <input {...api.getHiddenInputProps()} />
            </div>
          </fieldset>

          <div className="hstack">
            <button type="reset">Reset</button>
            <button type="button" onClick={() => setDisabled((d) => !d)}>
              {disabled ? "Enable" : "Disable"} fieldset
            </button>
          </div>

          <pre>{JSON.stringify(formData)}</pre>
        </form>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
