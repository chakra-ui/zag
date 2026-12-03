import * as angleSlider from "@zag-js/angle-slider"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/angle-slider.module.css"
import { Ghost, Log, Logs, Row, Stack, show } from "./shared"

const marks = [0, 45, 90, 135, 180, 225, 270, 315]

function useAngleSlider(props: Partial<angleSlider.Props> = {}) {
  const service = useMachine(angleSlider.machine, { id: useId(), ...props })
  return angleSlider.connect(service, normalizeProps)
}

function AngleSliderView(props: { api: angleSlider.Api; marks?: number[] }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Wind direction
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Thumb} {...api.getThumbProps()} />
        <div className={styles.MarkerGroup} {...api.getMarkerGroupProps()}>
          {(props.marks ?? marks).map((value) => (
            <div
              key={value}
              className={styles.Marker}
              {...api.getMarkerProps({ value })}
            />
          ))}
        </div>
      </div>
      <div className={styles.ValueText} {...api.getValueTextProps()}>
        {api.valueAsDegree}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

const directions = [
  { label: "N", value: 0 },
  { label: "E", value: 90 },
  { label: "S", value: 180 },
  { label: "W", value: 270 },
]

export function AngleSliderControlled() {
  const [value, setValue] = useState(90)
  const api = useAngleSlider({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack align="center">
      <Row>
        {directions.map((direction) => (
          <Ghost
            key={direction.label}
            onClick={() => setValue(direction.value)}
          >
            {direction.label}
          </Ghost>
        ))}
      </Row>
      <AngleSliderView api={api} />
    </Stack>
  )
}

export function AngleSliderStep() {
  const api = useAngleSlider({ step: 0.01, defaultValue: 120.25 })
  return <AngleSliderView api={api} />
}

export function AngleSliderValueChange() {
  const [change, setChange] = useState<angleSlider.ValueChangeDetails>()
  const [end, setEnd] = useState<number>()
  const api = useAngleSlider({
    onValueChange: setChange,
    onValueChangeEnd: (details) => setEnd(details.value),
  })
  return (
    <Stack align="center">
      <AngleSliderView api={api} />
      <Logs>
        <Log label="onValueChange" value={show(change?.valueAsDegree)} />
        <Log label="reason" value={show(change?.reason)} />
        <Log label="onValueChangeEnd" value={show(end)} />
      </Logs>
    </Stack>
  )
}

export function AngleSliderMarks() {
  const api = useAngleSlider({ defaultValue: 60 })
  return (
    <AngleSliderView
      api={api}
      marks={Array.from({ length: 24 }, (_, i) => i * 15)}
    />
  )
}
