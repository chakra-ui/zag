import * as meter from "@zag-js/meter"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/meter.module.css"
import { Button, Log, Row, Stack } from "./shared"

function useMeter(props: Partial<meter.Props> = {}) {
  const service = useMachine(meter.machine, { id: useId(), ...props })
  return meter.connect(service, normalizeProps)
}

interface MeterViewProps {
  api: meter.Api
  label: string
  /** Color the fill by `data-state` */
  thresholds?: boolean
}

function MeterView(props: MeterViewProps) {
  const { api, label } = props
  return (
    <div
      className={styles.Root}
      data-thresholds={props.thresholds || undefined}
      {...api.getRootProps()}
    >
      <span className={styles.Label} {...api.getLabelProps()}>
        {label}
      </span>
      <span className={styles.ValueText} {...api.getValueTextProps()}>
        {api.valueAsString}
      </span>
      <div className={styles.Track} {...api.getTrackProps()}>
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
    </div>
  )
}

export function MeterValue() {
  const [value, setValue] = useState(70)
  const api = useMeter({ value })
  return (
    <Stack>
      <MeterView api={api} label="Storage used" />
      <Row>
        <Button onClick={() => setValue(20)}>20</Button>
        <Button onClick={() => setValue(70)}>70</Button>
        <Button onClick={() => setValue(95)}>95</Button>
      </Row>
    </Stack>
  )
}

export function MeterMinMax() {
  const api = useMeter({
    min: 300,
    max: 850,
    value: 720,
    formatOptions: { style: "decimal" },
  })
  return (
    <Stack>
      <MeterView api={api} label="Credit score" />
      <Log label="percent" value={api.percentAsString} />
    </Stack>
  )
}

export function MeterThresholds() {
  const [value, setValue] = useState(70)
  const disk = useMeter({ value, low: 60, high: 85, optimum: 10 })
  const battery = useMeter({ value, low: 20, high: 50, optimum: 90 })
  return (
    <Stack>
      <div className={styles.Group}>
        <MeterView api={disk} label="Disk usage" thresholds />
        <MeterView api={battery} label="Battery" thresholds />
      </div>
      <Row>
        <Button onClick={() => setValue(15)}>15</Button>
        <Button onClick={() => setValue(70)}>70</Button>
        <Button onClick={() => setValue(95)}>95</Button>
      </Row>
      <Log
        label="valueState"
        value={`${disk.valueState} / ${battery.valueState}`}
      />
    </Stack>
  )
}

export function MeterValueText() {
  const api = useMeter({
    value: 48,
    translations: {
      value: ({ value, max }) => `${value} of ${max} GB used`,
    },
  })
  return (
    <Stack>
      <MeterView api={api} label="Cloud storage" />
      <Log label="aria-valuetext" value={api.valueAsString} />
    </Stack>
  )
}

export function MeterFormat() {
  const storage = useMeter({
    value: 120,
    max: 250,
    formatOptions: { style: "unit", unit: "gigabyte" },
  })
  const budget = useMeter({
    value: 1840,
    max: 2500,
    formatOptions: {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    },
  })
  const load = useMeter({ value: 40, locale: "de-DE" })
  return (
    <div className={styles.Group}>
      <MeterView api={storage} label="Storage" />
      <MeterView api={budget} label="Budget" />
      <MeterView api={load} label="Auslastung" />
    </div>
  )
}

export function MeterVertical() {
  const cpu = useMeter({ orientation: "vertical", value: 70 })
  const memory = useMeter({ orientation: "vertical", value: 45 })
  const disk = useMeter({ orientation: "vertical", value: 20 })
  return (
    <div className={styles.Bars}>
      <MeterView api={cpu} label="CPU" />
      <MeterView api={memory} label="Memory" />
      <MeterView api={disk} label="Disk" />
    </div>
  )
}
