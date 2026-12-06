"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/scroll-picker.css"

const months = scrollPicker.collection({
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

interface PickerProps {
  api: scrollPicker.Api
  label: string
}

function Picker(props: PickerProps) {
  const { api, label } = props
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>{label}</label>
      <div {...api.getControlProps()}>
        <div {...api.getViewportProps()}>
          {api.collection.items.map((item) => (
            <div key={api.collection.getItemValue(item)} {...api.getItemProps({ item })}>
              <span>{(item as (typeof months.items)[number]).label}</span>
            </div>
          ))}
        </div>
        <div {...api.getIndicatorProps()} />
      </div>
    </div>
  )
}

export default function Page() {
  const itemsService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "5",
  })

  const readOnlyService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "3",
    readOnly: true,
  })

  const disabledService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: months,
    defaultValue: "10",
    disabled: true,
  })

  return (
    <>
      <main className="scroll-picker">
        <div className="scroll-picker-group">
          <Picker api={scrollPicker.connect(itemsService, normalizeProps)} label="Disabled items" />
          <Picker api={scrollPicker.connect(readOnlyService, normalizeProps)} label="Read-only" />
          <Picker api={scrollPicker.connect(disabledService, normalizeProps)} label="Disabled" />
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={itemsService} />
      </Toolbar>
    </>
  )
}
