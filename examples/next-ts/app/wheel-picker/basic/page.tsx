"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId, useState } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/wheel-picker.css"

const frameworks = wheelPicker.collection({
  items: [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "solid", label: "Solid" },
    { value: "angular", label: "Angular", disabled: true },
    { value: "preact", label: "Preact" },
    { value: "lit", label: "Lit" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

const hours = wheelPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
})

export default function Page() {
  const [log, setLog] = useState<string[]>([])

  const service = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: frameworks,
    defaultValue: "svelte",
    name: "framework",
    onValueChange(details) {
      setLog((log) => [`${details.value} (${details.reason ?? "none"})`, ...log].slice(0, 6))
    },
  })

  const hourService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: hours,
    defaultValue: "09",
    loop: true,
  })

  const api = wheelPicker.connect(service, normalizeProps)
  const hourApi = wheelPicker.connect(hourService, normalizeProps)

  return (
    <>
      <main className="wheel-picker">
        <div className="wheel-picker-group">
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Framework</label>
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

          <div {...hourApi.getRootProps()}>
            <label {...hourApi.getLabelProps()}>Hour</label>
            <div {...hourApi.getControlProps()}>
              <div {...hourApi.getViewportProps()}>
                <div {...hourApi.getItemGroupProps()}>
                  {hourApi.items.map((row) => (
                    <div key={row.index} {...hourApi.getItemProps(row)}>
                      {row.item}
                    </div>
                  ))}
                </div>
              </div>
              <div {...hourApi.getHighlightProps()} />
            </div>
          </div>
        </div>

        <button onClick={() => api.setValue("react")}>Set to React</button>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
        <pre>{log.join("\n")}</pre>
      </Toolbar>
    </>
  )
}
