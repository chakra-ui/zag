import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggle from "@zag-js/toggle"
import { useId, useState } from "react"
import { LuBold, LuStar } from "react-icons/lu"
import styles from "../../styles/machines/toggle.module.css"
import { Button, Log, Row, Stack, show } from "./shared"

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

const words = ["Partly", "bold", "text"]

export function ToggleMixed() {
  const [boldWords, setBoldWords] = useState(["bold"])
  const [selection, setSelection] = useState(words)

  const boldCount = selection.filter((word) => boldWords.includes(word)).length
  const pressed =
    boldCount === selection.length ? true : boldCount ? "mixed" : false

  const api = useToggle({
    pressed,
    onPressedChange(details) {
      const others = boldWords.filter((word) => !selection.includes(word))
      setBoldWords(details.pressed ? [...others, ...selection] : others)
    },
  })

  return (
    <Stack>
      <BoldToggle api={api} />
      <p className={styles.Text}>
        {words.map((word) => (
          <span
            key={word}
            data-selected={selection.includes(word) || undefined}
          >
            {boldWords.includes(word) ? <strong>{word}</strong> : word}
          </span>
        ))}
      </p>
      <Row>
        <Button onClick={() => setSelection(words)}>Select all</Button>
        <Button onClick={() => setSelection(["bold"])}>Select “bold”</Button>
        <Button onClick={() => setSelection(["Partly"])}>
          Select “Partly”
        </Button>
      </Row>
      <Log label="pressed" value={String(pressed)} />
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
  ToggleMixed,
  ToggleIndicator,
}
