"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/scroll-picker.css"

const pad = (n: number) => String(n).padStart(2, "0")

const hours = scrollPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => pad(i + 1)),
})

const minutes = scrollPicker.collection({
  items: Array.from({ length: 60 }, (_, i) => pad(i)),
})

const periods = scrollPicker.collection({
  items: ["AM", "PM"],
})

interface PickerProps {
  api: scrollPicker.Api
}

function Picker(props: PickerProps) {
  const { api } = props
  return (
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <div {...api.getViewportProps()}>
          {api.collection.items.map((item) => (
            <div key={api.collection.getItemValue(item)} {...api.getItemProps({ item })}>
              <span>{item as string}</span>
            </div>
          ))}
        </div>
        <div {...api.getIndicatorProps()} />
      </div>
    </div>
  )
}

export default function Page() {
  const hourService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: hours,
    defaultValue: "09",
    "aria-label": "Hour",
  })

  const minuteService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: minutes,
    defaultValue: "30",
    "aria-label": "Minute",
  })

  const periodService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: periods,
    defaultValue: "AM",
    "aria-label": "AM or PM",
  })

  const hourApi = scrollPicker.connect(hourService, normalizeProps)
  const minuteApi = scrollPicker.connect(minuteService, normalizeProps)
  const periodApi = scrollPicker.connect(periodService, normalizeProps)

  return (
    <>
      <main className="scroll-picker">
        <fieldset className="scroll-picker-group">
          <legend>Alarm time</legend>
          <Picker api={hourApi} />
          <Picker api={minuteApi} />
          <Picker api={periodApi} />
        </fieldset>

        <output>
          {hourApi.value}:{minuteApi.value} {periodApi.value}
        </output>
      </main>

      <Toolbar viz>
        <StateVisualizer state={hourService} />
      </Toolbar>
    </>
  )
}
