"use client"

import * as dialog from "@zag-js/dialog"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import "@styles/dialog.css"

const fields = Array.from({ length: 20 }, (_, index) => `Field ${index + 1}`)

export default function Page() {
  const service = useMachine(dialog.machine, { id: useId() })
  const api = dialog.connect(service, normalizeProps)

  return (
    <main>
      <button {...api.getTriggerProps()}>Edit profile</button>
      {api.open && (
        <Portal>
          <div {...api.getBackdropProps()} />
          <div {...api.getPositionerProps()}>
            <div {...api.getContentProps()} style={{ overflow: "auto", maxHeight: 320 }}>
              <h2 {...api.getTitleProps()}>Edit profile</h2>
              <button {...api.getCloseTriggerProps()}>Close</button>
              {fields.map((field) => (
                <p key={field}>
                  <label>
                    {field} <input />
                  </label>
                </p>
              ))}
            </div>
          </div>
        </Portal>
      )}
    </main>
  )
}
