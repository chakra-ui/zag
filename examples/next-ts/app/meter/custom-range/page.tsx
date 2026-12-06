"use client"

import * as meter from "@zag-js/meter"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/meter.css"

export default function Page() {
  const [value, setValue] = useState(10)

  const service = useMachine(meter.machine, {
    id: useId(),
    min: -20,
    max: 40,
    low: 0,
    high: 25,
    optimum: 18,
    value,
    formatOptions: { style: "unit", unit: "celsius" },
  })

  const api = meter.connect(service, normalizeProps)

  const diskService = useMachine(meter.machine, { id: useId(), value: 30 })
  const disk = meter.connect(diskService, normalizeProps)

  return (
    <main className="meter">
      <div {...api.getRootProps()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span {...api.getLabelProps()}>Temperature</span>
          <span {...api.getValueTextProps()}>
            {api.valueAsString} · {api.percentAsString}
          </span>
        </div>
        <div {...api.getTrackProps()}>
          <div {...api.getIndicatorProps()} />
        </div>
      </div>

      <div className="meter-actions">
        <button type="button" onClick={() => setValue(-30)}>
          Set -30
        </button>
        <button type="button" onClick={() => setValue(18)}>
          Set 18
        </button>
        <button type="button" onClick={() => setValue(50)}>
          Set 50
        </button>
      </div>

      <div {...disk.getRootProps()} aria-label="Disk usage">
        <div {...disk.getTrackProps()}>
          <div {...disk.getIndicatorProps()} />
        </div>
      </div>
    </main>
  )
}
