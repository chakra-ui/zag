"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/wheel-picker.css"

const pad = (n: number) => String(n).padStart(2, "0")

const hours = wheelPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => pad(i + 1)),
})

const minutes = wheelPicker.collection({
  items: Array.from({ length: 60 }, (_, i) => pad(i)),
})

const periods = wheelPicker.collection({
  items: ["AM", "PM"],
})

interface WheelProps {
  api: wheelPicker.Api
}

function Wheel(props: WheelProps) {
  const { api } = props
  return (
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <div {...api.getViewportProps()}>
          <div {...api.getItemGroupProps()}>
            {api.items.map((row) => (
              <div key={row.index} {...api.getItemProps(row)}>
                {row.item as string}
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
  const hourService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: hours,
    defaultValue: "09",
    loop: true,
    "aria-label": "Hour",
  })

  const minuteService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: minutes,
    defaultValue: "30",
    loop: true,
    "aria-label": "Minute",
  })

  const periodService = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: periods,
    defaultValue: "AM",
    "aria-label": "AM or PM",
  })

  const hourApi = wheelPicker.connect(hourService, normalizeProps)
  const minuteApi = wheelPicker.connect(minuteService, normalizeProps)
  const periodApi = wheelPicker.connect(periodService, normalizeProps)

  return (
    <>
      <main className="wheel-picker">
        <fieldset className="wheel-picker-group">
          <legend>Alarm time</legend>
          <Wheel api={hourApi} />
          <Wheel api={minuteApi} />
          <Wheel api={periodApi} />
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
