"use client"

import * as progress from "@zag-js/progress"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import "@styles/progress.css"

export default function Page() {
  const [running, setRunning] = useState(false)
  const [value, setValue] = useState(0)

  const service = useMachine(progress.machine, {
    id: useId(),
    value,
  })

  const api = progress.connect(service, normalizeProps)

  useEffect(() => {
    if (!running) return
    if (value === 100) {
      setRunning(false)
      return
    }
    const id = setTimeout(() => setValue(Math.min(100, value + Math.ceil(Math.random() * 12))), 300)
    return () => clearTimeout(id)
  }, [running, value])

  return (
    <main className="progress">
      <div className="vstack gap-4">
        <div {...api.getRootProps()}>
          <div className="progress-header">
            <span {...api.getLabelProps()}>report.pdf</span>
            <span {...api.getValueTextProps()}>{api.valueAsString}</span>
          </div>
          <div {...api.getTrackProps()}>
            <div {...api.getRangeProps()} />
          </div>
          <span {...api.getViewProps({ state: "loading" })}>Uploading…</span>
          <span {...api.getViewProps({ state: "complete" })}>Upload complete</span>
        </div>

        <div className="hstack">
          <button
            disabled={running}
            onClick={() => {
              setValue(0)
              setRunning(true)
            }}
          >
            {api.value === 100 ? "Upload again" : "Start upload"}
          </button>
        </div>
      </div>
    </main>
  )
}
