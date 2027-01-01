"use client"

import styles from "@styles/drawer.module.css"
import { Timeout } from "@zag-js/dom-query"
import * as drawer from "@zag-js/drawer"
import { normalizeProps, useMachine } from "@zag-js/react"
import { XIcon } from "lucide-react"
import { useEffect, useId, useState } from "react"
import { Presence } from "@/components/presence"

const DELAY = 300

export default function Page() {
  const [open, setOpen] = useState(true)
  const [timeout] = useState(() => new Timeout())

  useEffect(() => timeout.cancel, [timeout])

  const service = useMachine(drawer.machine, {
    id: useId(),
    open,
    onOpenChange({ open }) {
      // Simulate an async setter (history API, transitions, etc.)
      timeout.start(DELAY, () => setOpen(open))
    },
  })

  const api = drawer.connect(service, normalizeProps)

  return (
    <main style={{ padding: 20 }}>
      <h3>Controlled (async/delayed setter)</h3>
      <p style={{ fontSize: 14, color: "#6b7280" }}>
        The <code>open</code> setter is delayed by {DELAY}ms to mimic an async source of truth.
      </p>
      <button className={styles.trigger} {...api.getTriggerProps()}>
        Toggle Drawer
      </button>
      <Presence className={styles.backdrop} {...api.getBackdropProps()} />
      <div className={styles.positioner} {...api.getPositionerProps()}>
        <Presence className={styles.content} {...api.getContentProps()}>
          <div className={styles.grabber} {...api.getGrabberProps()}>
            <div className={styles.grabberIndicator} {...api.getGrabberIndicatorProps()} />
          </div>
          <div {...api.getTitleProps()}>Controlled Drawer (async)</div>
          <p {...api.getDescriptionProps()}>Swipe down to close or click the backdrop. Watch for flicker.</p>
          <p style={{ fontSize: 14 }}>
            Open: <strong>{String(open)}</strong>
          </p>
          <button {...api.getCloseTriggerProps()}>
            <XIcon />
          </button>
        </Presence>
      </div>
    </main>
  )
}
