"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId, useState } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/scroll-picker.css"

const fruits = scrollPicker.collection({
  items: ["Apple", "Banana", "Cherry", "Grape", "Lemon", "Mango", "Orange", "Peach", "Pear", "Plum"],
})

export default function Page() {
  const [value, setValue] = useState<string | null>("Mango")

  const service = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: fruits,
    value,
    onValueChange(details) {
      setValue(details.value)
    },
  })

  const api = scrollPicker.connect(service, normalizeProps)

  return (
    <>
      <main className="scroll-picker">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Fruit</label>
          <div {...api.getControlProps()}>
            <div {...api.getViewportProps()}>
              {api.collection.items.map((item) => (
                <div key={api.collection.getItemValue(item)} {...api.getItemProps({ item })}>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div {...api.getIndicatorProps()} />
          </div>
        </div>

        <output>Value: {value ?? "none"}</output>

        <div className="scroll-picker-group">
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
