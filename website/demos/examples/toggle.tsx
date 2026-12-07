import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggle from "@zag-js/toggle"
import { useId, useState } from "react"
import { LuBold, LuStar } from "react-icons/lu"
import styles from "../../styles/machines/toggle.module.css"
import { Button, Log, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

function useToggle(props: Partial<toggle.Props> = {}) {
  const service = useMachine(toggle.machine, { id: useId(), ...props })
  return toggle.connect(service, normalizeProps)
}

function BoldToggle(props: { api: toggle.Api }) {
  const { api } = props
  return (
    <button
      className={`${styles.Root} ${styles.IconOnly}`}
      aria-label="Bold"
      {...api.getRootProps()}
    >
      <span className={styles.Indicator} {...api.getIndicatorProps()}>
        <LuBold />
      </span>
    </button>
  )
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function ToggleControlled() {
  const [pressed, setPressed] = useState(true)
  const api = useToggle({
    pressed,
    onPressedChange: (details) => setPressed(details.pressed),
  })
  return (
    <Stack>
      <BoldToggle api={api} />
      <Log label="pressed" value={String(pressed)} />
      <Button onClick={() => setPressed(false)}>Clear bold</Button>
    </Stack>
  )
}

export function TogglePressedChange() {
  const [details, setDetails] = useState<toggle.PressedChangeDetails>()
  const api = useToggle({ onPressedChange: setDetails })
  return (
    <Stack>
      <BoldToggle api={api} />
      <Log label="onPressedChange" value={show(details)} />
    </Stack>
  )
}

export function ToggleIndicator() {
  const api = useToggle()
  return (
    <button className={styles.Root} {...api.getRootProps()}>
      <span className={styles.Indicator} {...api.getIndicatorProps()}>
        <LuStar fill={api.pressed ? "currentColor" : "none"} />
      </span>
      Star
    </button>
  )
}

export const toggleExamples = {
  ToggleControlled,
  TogglePressedChange,
  ToggleIndicator,
}
