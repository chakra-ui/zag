"use client"

import styles from "@styles/drawer.module.css"
import * as drawer from "@zag-js/drawer"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { Presence } from "@/components/presence"

export default function Page() {
  const [open, setOpen] = useState(false)
  const [refuse, setRefuse] = useState(true)
  const [asked, setAsked] = useState<string[]>([])

  const service = useMachine(drawer.machine, {
    id: useId(),
    open,
    onOpenChange(details) {
      setAsked((prev) => [...prev, `${details.open ? "open" : "close"}: ${details.reason}`])
      if (!refuse) setOpen(details.open)
    },
  })

  const api = drawer.connect(service, normalizeProps)

  return (
    <main>
      <label>
        <input type="checkbox" checked={refuse} onChange={(event) => setRefuse(event.currentTarget.checked)} />
        Refuse changes
      </label>

      <button type="button" className={styles.trigger} onClick={() => setOpen(true)}>
        Open from the owner
      </button>

      <output aria-label="Asked">{asked.join(", ") || "-"}</output>

      <div className={styles.swipeArea} {...api.getSwipeAreaProps()} />

      <Presence className={styles.backdrop} {...api.getBackdropProps()} />
      <div className={styles.positioner} {...api.getPositionerProps()}>
        <Presence className={styles.content} {...api.getContentProps()}>
          <div className={styles.grabber} {...api.getGrabberProps()}>
            <div className={styles.grabberIndicator} {...api.getGrabberIndicatorProps()} />
          </div>
          <div {...api.getTitleProps()}>Drawer</div>
          <p {...api.getDescriptionProps()}>Its owner refuses to open or close it.</p>
          <button {...api.getCloseTriggerProps()}>Close</button>
        </Presence>
      </div>
    </main>
  )
}
