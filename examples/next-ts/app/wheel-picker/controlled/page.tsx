"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId, useState } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/wheel-picker.css"

const fruits = wheelPicker.collection({
  items: ["Apple", "Banana", "Cherry", "Grape", "Lemon", "Mango", "Orange", "Peach", "Pear", "Plum"],
})

export default function Page() {
  const [value, setValue] = useState<string | null>("Mango")

  const service = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: fruits,
    value,
    onValueChange(details) {
      setValue(details.value)
    },
  })

  const api = wheelPicker.connect(service, normalizeProps)

  return (
    <>
      <main className="wheel-picker">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Fruit</label>
          <div {...api.getControlProps()}>
            <div {...api.getViewportProps()}>
              <div {...api.getItemGroupProps()}>
                {api.items.map((row) => (
                  <div key={row.index} {...api.getItemProps(row)}>
                    {row.item}
                  </div>
                ))}
              </div>
            </div>
            <div {...api.getHighlightProps()} />
          </div>
        </div>

        <output>Value: {value ?? "none"}</output>

        <div className="wheel-picker-group">
          <button onClick={() => setValue("Apple")}>Apple</button>
          <button onClick={() => setValue("Plum")}>Plum</button>
          <button
            onClick={() => {
              const next = fruits.items[Math.floor(Math.random() * fruits.size)]
              setValue(next)
            }}
          >
            Random
          </button>
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
