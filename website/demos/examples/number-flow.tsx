import * as numberFlow from "@zag-js/number-flow"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/number-flow.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

export function useNumberFlow(props: Partial<numberFlow.Props> = {}) {
  const service = useMachine(numberFlow.machine, { id: useId(), ...props })
  return numberFlow.connect(service, normalizeProps)
}

export function NumberView(props: { api: numberFlow.Api; className?: string }) {
  const { api, className } = props
  return (
    <div
      className={[styles.Root, className].filter(Boolean).join(" ")}
      {...api.getRootProps()}
    >
      {api.segments.map((segment) =>
        segment.kind === "digit" ? (
          <span
            key={segment.key}
            className={styles.Digit}
            {...api.getDigitProps({ segment })}
          >
            <span {...api.getDigitTrackProps({ segment })}>
              {api.digitCells.map((cell) => (
                <span
                  key={cell.index}
                  className={styles.Cell}
                  {...api.getDigitCellProps({ segment, cell })}
                >
                  {cell.glyph}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span
            key={segment.key}
            className={styles.Symbol}
            {...api.getSymbolProps({ segment })}
          >
            {segment.value}
          </span>
        ),
      )}
      <span {...api.getValueTextProps()}>{api.announcedValueText}</span>
    </div>
  )
}

function Steps(props: {
  value: number
  onChange: (value: number) => void
  step: number
}) {
  const { value, onChange, step } = props
  return (
    <Row>
      <Button onClick={() => onChange(value - step)}>−{step}</Button>
      <Button onClick={() => onChange(value + step)}>+{step}</Button>
    </Row>
  )
}

export function NumberFlowValue() {
  const [price, setPrice] = useState(12)
  const api = useNumberFlow({
    value: price,
    formatOptions: {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
    suffix: "/mo",
  })
  return (
    <Stack align="center">
      <NumberView api={api} />
      <Row>
        <Button aria-pressed={price === 12} onClick={() => setPrice(12)}>
          Monthly
        </Button>
        <Button aria-pressed={price === 9} onClick={() => setPrice(9)}>
          Yearly
        </Button>
      </Row>
    </Stack>
  )
}

export function NumberFlowFormat() {
  const [step, setStep] = useState(0)
  const euro = useNumberFlow({
    value: 1234.56 + step * 98.76,
    locale: "de-DE",
    formatOptions: { style: "currency", currency: "EUR" },
  })
  const compact = useNumberFlow({
    value: 12400 + step * 3300,
    formatOptions: { notation: "compact" },
  })
  const arabic = useNumberFlow({ value: 1234 + step * 87, locale: "ar-EG" })
  return (
    <Stack align="center">
      <div className={styles.Group}>
        <NumberView api={euro} className={styles.Small} />
        <span className={styles.Caption}>de-DE, EUR</span>
      </div>
      <div className={styles.Group}>
        <NumberView api={compact} className={styles.Small} />
        <span className={styles.Caption}>compact</span>
      </div>
      <div className={styles.Group}>
        <NumberView api={arabic} className={styles.Small} />
        <span className={styles.Caption}>ar-EG</span>
      </div>
      <Row>
        <Button onClick={() => setStep((n) => n + 1)}>Increase</Button>
      </Row>
    </Stack>
  )
}

export function NumberFlowAffix() {
  const [value, setValue] = useState(820)
  const api = useNumberFlow({ value, prefix: "~", suffix: " req/s" })
  return (
    <Stack align="center">
      <NumberView api={api} />
      <Steps value={value} onChange={setValue} step={45} />
    </Stack>
  )
}

const spinModes: numberFlow.SpinMode[] = [
  "auto",
  "shorter",
  "increasing",
  "decreasing",
  "continuous",
]

export function NumberFlowSpinMode() {
  const [value, setValue] = useState(12)
  const [spinMode, setSpinMode] = useState<numberFlow.SpinMode>("auto")
  const api = useNumberFlow({ value, spinMode })
  return (
    <Stack align="center">
      <NumberView api={api} className={styles.Ticker} />
      <Row>
        <Button onClick={() => setValue(value === 12 ? 30 : 12)}>
          {value === 12 ? "Go to 30" : "Back to 12"}
        </Button>
      </Row>
      <Row>
        {spinModes.map((mode) => (
          <Ghost
            key={mode}
            aria-pressed={spinMode === mode}
            onClick={() => setSpinMode(mode)}
          >
            {mode}
          </Ghost>
        ))}
      </Row>
    </Stack>
  )
}

export function NumberFlowTiming() {
  const [value, setValue] = useState(4210)
  const api = useNumberFlow({
    value,
    spinTiming: { duration: "1200ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
    transformTiming: { duration: "600ms", easing: "ease-out" },
  })
  return (
    <Stack align="center">
      <NumberView api={api} />
      <Steps value={value} onChange={setValue} step={5000} />
    </Stack>
  )
}

export function NumberFlowStagger() {
  const [value, setValue] = useState(11111)
  const api = useNumberFlow({ value, spinTiming: { stagger: "40ms" } })
  return (
    <Stack align="center">
      <NumberView api={api} />
      <Steps value={value} onChange={setValue} step={11111} />
    </Stack>
  )
}

export function NumberFlowSpinEvents() {
  const [value, setValue] = useState(3.14)
  const [started, setStarted] = useState<number[]>()
  const [settled, setSettled] = useState<number[]>()
  const api = useNumberFlow({
    value,
    formatOptions: { maximumFractionDigits: 2 },
    onSpinStart: (details) => setStarted(details.places),
    onSpinEnd: (details) => setSettled(details.places),
  })
  return (
    <Stack align="center">
      <NumberView api={api} />
      <Steps
        value={value}
        onChange={(v) => setValue(Math.round(v * 100) / 100)}
        step={1.11}
      />
      <Log label="onSpinStart" value={show(started)} />
      <Log label="onSpinEnd" value={show(settled)} />
    </Stack>
  )
}
