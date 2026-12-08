import * as presence from "@zag-js/presence"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"
import { LuCheck } from "react-icons/lu"
import styles from "../styles/machines/presence.module.css"
import { Button, Log, Logs, Stack } from "./examples/shared"

export const Presence = () => {
  const [open, setOpen] = useState(true)
  const [mounted, setMounted] = useState(true)

  return (
    <Stack align="center">
      <Button
        className={styles.Toggle}
        onClick={() => {
          setOpen((value) => !value)
          setMounted(true)
        }}
      >
        {open ? "Hide" : "Show"}
      </Button>
      <div className={styles.Slot}>
        <AnimatePresence
          present={open}
          onExitComplete={() => setMounted(false)}
        >
          <LuCheck className={styles.Icon} aria-hidden />
          <div>
            <span className={styles.Title}>Changes saved</span>
            <span className={styles.Description}>
              Your draft is up to date.
            </span>
          </div>
        </AnimatePresence>
      </div>
      <Logs>
        <Log
          label="present"
          value={<span className={styles.Value}>{String(open)}</span>}
        />
        <Log
          label="mounted"
          value={<span className={styles.Value}>{String(mounted)}</span>}
        />
      </Logs>
    </Stack>
  )
}

interface AnimatePresenceProps {
  present: boolean
  onExitComplete?: () => void
  children: React.ReactNode
}

function AnimatePresence(props: AnimatePresenceProps) {
  const service = useMachine(presence.machine, {
    present: props.present,
    onExitComplete: props.onExitComplete,
  })

  const api = presence.connect(service, normalizeProps)

  if (!api.present) return null

  return (
    <div
      className={styles.Content}
      data-state={api.skip ? undefined : props.present ? "open" : "closed"}
      ref={api.setNode}
    >
      {props.children}
    </div>
  )
}
