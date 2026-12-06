import * as progress from "@zag-js/progress"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import styles from "../../styles/machines/progress.module.css"
import { Button, Ghost, Log, Row, Stack } from "./shared"

function useProgress(props: Partial<progress.Props> = {}) {
  const service = useMachine(progress.machine, { id: useId(), ...props })
  return progress.connect(service, normalizeProps)
}

function Linear(props: { api: progress.Api; label: string }) {
  const { api, label } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <span className={styles.Label} {...api.getLabelProps()}>
        {label}
      </span>
      <span className={styles.ValueText} {...api.getValueTextProps()}>
        {api.valueAsString}
      </span>
      <div className={styles.Track} {...api.getTrackProps()}>
        <div className={styles.Range} {...api.getRangeProps()} />
      </div>
    </div>
  )
}

function Circular(props: {
  api: progress.Api
  label: string
  size?: string
  thickness?: string
}) {
  const { api, label, size, thickness } = props
  // Too small a ring can't fit the value
  const showValue = !size || parseInt(size) >= 64
  const circle = api.getCircleProps() as any
  const vars: Record<string, string> = {}
  if (size) vars["--size"] = size
  if (thickness) vars["--thickness"] = thickness
  return (
    <div className={styles.CircleRoot} {...api.getRootProps()}>
      <div className={styles.CircleBody}>
        <svg
          className={styles.Circle}
          {...circle}
          style={{ ...circle.style, ...vars }}
        >
          <circle
            className={styles.CircleTrack}
            {...(api.getCircleTrackProps() as any)}
          />
          <circle
            className={styles.CircleRange}
            {...(api.getCircleRangeProps() as any)}
          />
        </svg>
        {showValue && (
          <span className={styles.ValueText} {...api.getValueTextProps()}>
            {api.valueAsString}
          </span>
        )}
      </div>
      <span className={styles.Label} {...api.getLabelProps()}>
        {label}
      </span>
    </div>
  )
}

/** Counts up to 100 while running, like an upload */
function useUpload(initial = 0) {
  const [value, setValue] = useState(initial)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setValue((v) => {
        const next = Math.min(v + 4, 100)
        if (next === 100) setRunning(false)
        return next
      })
    }, 120)
    return () => clearInterval(id)
  }, [running])

  const start = () => {
    if (value === 100) setValue(0)
    setRunning(true)
  }

  return { value, running, start }
}

export function ProgressValue() {
  const upload = useUpload(0)
  const api = useProgress({ value: upload.value })
  return (
    <Stack>
      <Linear api={api} label="Uploading photos" />
      <Row>
        <Button onClick={upload.start} disabled={upload.running}>
          {upload.value === 100 ? "Upload again" : "Start upload"}
        </Button>
      </Row>
    </Stack>
  )
}

export function ProgressMinMax() {
  const [value, setValue] = useState(250)
  const api = useProgress({ min: 0, max: 1000, value })
  return (
    <Stack>
      <Linear api={api} label="Files synced" />
      <Row>
        <Button onClick={() => setValue(Math.max(value - 250, 0))}>−250</Button>
        <Button onClick={() => setValue(Math.min(value + 250, 1000))}>
          +250
        </Button>
      </Row>
      <Log label="value" value={`${api.value} / ${api.max}`} />
    </Stack>
  )
}

export function ProgressIndeterminate() {
  const [value, setValue] = useState<number | null>(null)
  const api = useProgress({ value })
  return (
    <Stack>
      <Linear api={api} label="Reconnecting" />
      <Row>
        <Ghost onClick={() => setValue(value === null ? 60 : null)}>
          {value === null ? "Set to 60" : "Set to null"}
        </Ghost>
      </Row>
    </Stack>
  )
}

export function ProgressValueText() {
  const [value, setValue] = useState<number | null>(30)
  const api = useProgress({
    value,
    translations: {
      value: ({ value, max }) =>
        value == null ? "Loading…" : `${value} of ${max} items`,
    },
  })
  return (
    <Stack>
      <Linear api={api} label="Import" />
      <Row>
        <Button onClick={() => setValue(30)}>30</Button>
        <Button onClick={() => setValue(80)}>80</Button>
        <Ghost onClick={() => setValue(null)}>null</Ghost>
      </Row>
      <Log label="aria-valuetext" value={api.valueAsString} />
    </Stack>
  )
}

export function ProgressFormat() {
  const items = useProgress({
    value: 18,
    max: 40,
    formatOptions: { style: "decimal" },
    translations: { value: ({ value, max }) => `${value} / ${max}` },
  })
  const precise = useProgress({
    value: 42.5,
    locale: "fr-FR",
    formatOptions: { style: "percent", maximumFractionDigits: 1 },
  })
  return (
    <div className={styles.Group}>
      <Linear api={items} label="Lessons done" />
      <Linear api={precise} label="Téléversement" />
    </div>
  )
}

export function ProgressVertical() {
  const a = useProgress({ orientation: "vertical", value: 80 })
  const b = useProgress({ orientation: "vertical", value: 45 })
  const c = useProgress({ orientation: "vertical", value: null })
  return (
    <div className={styles.Bars}>
      <Linear api={a} label="Build" />
      <Linear api={b} label="Tests" />
      <Linear api={c} label="Deploy" />
    </div>
  )
}

function Ring(props: { label: string; size?: string; thickness?: string }) {
  const api = useProgress({ value: 65 })
  return <Circular api={api} {...props} />
}

export function ProgressCircleSize() {
  return (
    <Row>
      <Ring label="Small" size="48px" thickness="6px" />
      <Ring label="Medium" size="80px" thickness="8px" />
      <Ring label="Large" size="120px" />
    </Row>
  )
}

export function ProgressCircleThickness() {
  return (
    <Row>
      <Ring label="4px" thickness="4px" />
      <Ring label="12px" thickness="12px" />
      <Ring label="24px" thickness="24px" />
    </Row>
  )
}
