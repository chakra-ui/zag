"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/wheel-picker.css"

const months = wheelPicker.collection({
  items: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ].map((label, index) => ({ value: String(index + 1), label, disabled: index >= 5 && index <= 7 })),
  isItemDisabled: (item) => item.disabled,
})

interface WheelProps {
  api: wheelPicker.Api
  label: string
}

function Wheel(props: WheelProps) {
  const { api, label } = props
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>{label}</label>
      <div {...api.getControlProps()}>
        <div {...api.getViewportProps()}>
          <div {...api.getItemGroupProps()}>
            {api.items.map((row) => (
              <div key={row.index} {...api.getItemProps(row)}>
                {(row.item as (typeof months.items)[number]).label}
              </div>
            ))}
          </div>
        </div>
        <div {...api.getHighlightProps()} />
      </div>
    </div>
  )
}

export default function Page() {
  const itemsService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "5",
  })

  const readOnlyService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "3",
    readOnly: true,
  })

  const disabledService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "10",
    disabled: true,
  })

  return (
    <>
      <main className="wheel-picker">
        <div className="wheel-picker-group">
          <Wheel api={wheelPicker.connect(itemsService, normalizeProps)} label="Disabled items" />
          <Wheel api={wheelPicker.connect(readOnlyService, normalizeProps)} label="Read-only" />
          <Wheel api={wheelPicker.connect(disabledService, normalizeProps)} label="Disabled" />
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={itemsService} />
      </Toolbar>
    </>
  )
}
