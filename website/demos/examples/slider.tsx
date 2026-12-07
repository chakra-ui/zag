import * as slider from "@zag-js/slider"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/slider.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

function useSlider(props: Partial<slider.Props> = {}) {
  const service = useMachine(slider.machine, {
    id: useId(),
    thumbSize: 18,
    ...props,
  })
  return slider.connect(service, normalizeProps)
}

interface SliderViewProps {
  api: slider.Api
  label?: string
  valueText?: React.ReactNode
  marks?: number[]
  formatMark?: (value: number) => string
  indicator?: (value: number) => React.ReactNode
}

function SliderView(props: SliderViewProps) {
  const { api, label = "Volume", marks, formatMark = String, indicator } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Header}>
        <label className={styles.Label} {...api.getLabelProps()}>
          {label}
        </label>
        <output className={styles.ValueText} {...api.getValueTextProps()}>
          {props.valueText ?? api.value.join(" – ")}
        </output>
      </div>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Track} {...api.getTrackProps()}>
          <div className={styles.Range} {...api.getRangeProps()} />
        </div>
        {api.value.map((_, index) => (
          <div
            key={index}
            className={styles.Thumb}
            {...api.getThumbProps({ index })}
          >
            <input {...api.getHiddenInputProps({ index })} />
          </div>
        ))}
        {indicator &&
          api.value.map((value, index) => (
            <span
              key={index}
              className={styles.DraggingIndicator}
              {...api.getDraggingIndicatorProps({ index })}
            >
              {indicator(value)}
            </span>
          ))}
      </div>
      {marks && (
        <div className={styles.MarkerGroup} {...api.getMarkerGroupProps()}>
          {marks.map((value) => (
            <span
              key={value}
              className={styles.Marker}
              {...api.getMarkerProps({ value })}
            >
              {formatMark(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const percent = (value: number) => `${value}%`

export function SliderDefaultValue() {
  const api = useSlider({ defaultValue: [40] })
  return <SliderView api={api} />
}

export function SliderControlled() {
  const [value, setValue] = useState([100])
  const api = useSlider({
    min: 25,
    max: 200,
    step: 5,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  const zoom = (by: number) =>
    setValue(([current]) => [Math.min(200, Math.max(25, current + by))])
  return (
    <Stack>
      <SliderView api={api} label="Zoom" valueText={percent(value[0])} />
      <Row>
        <Button onClick={() => zoom(-25)}>Zoom out</Button>
        <Button onClick={() => setValue([100])}>Actual size</Button>
        <Button onClick={() => zoom(25)}>Zoom in</Button>
      </Row>
    </Stack>
  )
}

export function SliderStep() {
  const api = useSlider({ min: 0.25, max: 2, step: 0.25, defaultValue: [1] })
  return (
    <SliderView
      api={api}
      label="Playback speed"
      valueText={`${api.value[0]}×`}
    />
  )
}

export function SliderValueChange() {
  const [changing, setChanging] = useState<slider.ValueChangeDetails>()
  const [saved, setSaved] = useState<number[]>()
  const api = useSlider({
    min: 12,
    max: 24,
    defaultValue: [16],
    onValueChange: setChanging,
    onValueChangeEnd: (details) => setSaved(details.value),
  })
  return (
    <Stack>
      <SliderView api={api} label="Text size" valueText={`${api.value[0]}px`} />
      <Log label="onValueChange" value={show(changing)} />
      <Log label="saved on release" value={show(saved)} />
    </Stack>
  )
}

const storage = (gb: number) =>
  gb >= 1000 ? `${Number((gb / 1000).toFixed(2))} TB` : `${gb} GB`

export function SliderValueText() {
  const api = useSlider({
    min: 50,
    max: 2000,
    step: 50,
    defaultValue: [500],
    getAriaValueText: ({ value }) => storage(value),
  })
  return (
    <SliderView api={api} label="Storage" valueText={storage(api.value[0])} />
  )
}

export function SliderMarks() {
  const api = useSlider({ step: 25, defaultValue: [75] })
  return (
    <SliderView
      api={api}
      label="Image quality"
      valueText={percent(api.value[0])}
      marks={[0, 25, 50, 75, 100]}
      formatMark={percent}
    />
  )
}

const time = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

export function SliderRange() {
  const api = useSlider({
    min: 0,
    max: 1440,
    step: 30,
    defaultValue: [360, 1080],
    getAriaLabel: ({ index }) =>
      index === 0 ? "Earliest departure" : "Latest departure",
    getAriaValueText: ({ value }) => time(value),
  })
  return (
    <SliderView
      api={api}
      label="Departure"
      valueText={api.value.map(time).join(" – ")}
    />
  )
}

export function SliderRangeMinSteps() {
  const api = useSlider({
    min: 18,
    max: 80,
    minStepsBetweenThumbs: 5,
    defaultValue: [25, 40],
    getAriaLabel: ({ index }) => (index === 0 ? "Minimum age" : "Maximum age"),
  })
  return (
    <SliderView
      api={api}
      label="Audience age"
      valueText={api.value.join(" – ")}
    />
  )
}

const collisions = ["none", "push", "swap"] as const

export function SliderThumbCollision() {
  const [behavior, setBehavior] = useState<(typeof collisions)[number]>("push")
  const api = useSlider({
    defaultValue: [20, 50, 80],
    thumbCollisionBehavior: behavior,
  })
  return (
    <Stack>
      <SliderView api={api} label="Gradient stops" />
      <Row>
        {collisions.map((value) => (
          <Ghost
            key={value}
            aria-pressed={behavior === value}
            onClick={() => setBehavior(value)}
          >
            {value}
          </Ghost>
        ))}
      </Row>
    </Stack>
  )
}

const bands = ["60 Hz", "1 kHz", "8 kHz"]

function Band(props: { label: string; defaultValue: number }) {
  const api = useSlider({
    orientation: "vertical",
    min: -12,
    max: 12,
    defaultValue: [props.defaultValue],
    origin: 0,
  })
  return (
    <SliderView
      api={api}
      label={props.label}
      valueText={`${api.value[0]} dB`}
    />
  )
}

export function SliderVertical() {
  return (
    <Row>
      {bands.map((band, index) => (
        <Band key={band} label={band} defaultValue={[4, -2, 6][index]} />
      ))}
    </Row>
  )
}

export function SliderOrigin() {
  const api = useSlider({
    min: -50,
    max: 50,
    origin: "center",
    defaultValue: [20],
  })
  const value = api.value[0]
  return (
    <SliderView
      api={api}
      label="Balance"
      valueText={
        value === 0 ? "Center" : `${Math.abs(value)} ${value < 0 ? "L" : "R"}`
      }
      marks={[-50, 0, 50]}
      formatMark={(mark) => (mark === 0 ? "C" : mark < 0 ? "L" : "R")}
    />
  )
}

export function SliderThumbAlignment() {
  const [alignment, setAlignment] = useState<"center" | "contain">("contain")
  const api = useSlider({ thumbAlignment: alignment, defaultValue: [0] })
  return (
    <Stack>
      <SliderView api={api} />
      <Row>
        <Ghost
          aria-pressed={alignment === "center"}
          onClick={() => setAlignment("center")}
        >
          center
        </Ghost>
        <Ghost
          aria-pressed={alignment === "contain"}
          onClick={() => setAlignment("contain")}
        >
          contain
        </Ghost>
      </Row>
    </Stack>
  )
}

const hz = (value: number) =>
  value >= 1000
    ? `${Number((value / 1000).toFixed(1))} kHz`
    : `${Math.round(value)} Hz`

export function SliderLogScale() {
  const api = useSlider({
    min: 20,
    max: 20000,
    step: 1,
    scale: "log",
    defaultValue: [1000],
  })
  return (
    <SliderView
      api={api}
      label="Cutoff"
      valueText={hz(api.value[0])}
      marks={[20, 200, 2000, 20000]}
      formatMark={hz}
    />
  )
}

export function SliderDraggingIndicator() {
  const api = useSlider({ min: 10, max: 30, step: 0.5, defaultValue: [21] })
  return (
    <SliderView
      api={api}
      label="Temperature"
      valueText={`${api.value[0]}°C`}
      indicator={(value) => `${value}°C`}
    />
  )
}

export function SliderDisabledThumb() {
  const api = useSlider({ defaultValue: [30, 70] })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Header}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Shift
        </label>
        <output className={styles.ValueText} {...api.getValueTextProps()}>
          {api.value.map((value) => `${value / 5}:00`).join(" – ")}
        </output>
      </div>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Track} {...api.getTrackProps()}>
          <div className={styles.Range} {...api.getRangeProps()} />
        </div>
        <div
          className={styles.Thumb}
          {...api.getThumbProps({ index: 0, disabled: true })}
        >
          <input {...api.getHiddenInputProps({ index: 0, disabled: true })} />
        </div>
        <div className={styles.Thumb} {...api.getThumbProps({ index: 1 })}>
          <input {...api.getHiddenInputProps({ index: 1 })} />
        </div>
      </div>
    </div>
  )
}

export function SliderFocusChange() {
  const [focused, setFocused] = useState(-1)
  const api = useSlider({
    defaultValue: [25, 75],
    onFocusChange: (details) => setFocused(details.focusedIndex),
  })
  return (
    <Stack>
      <SliderView api={api} label="Range" />
      <Log label="focusedIndex" value={focused} />
    </Stack>
  )
}

export function SliderForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = useSlider({ name: "volume", defaultValue: [40] })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(String(new FormData(event.currentTarget).get("volume")))
      }}
    >
      <Stack>
        <SliderView api={api} />
        <Row>
          <Button type="submit">Submit</Button>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="volume" value={submitted} />
      </Stack>
    </form>
  )
}

export function SliderDisabledReadOnly() {
  const [disabled, setDisabled] = useState(true)
  const [readOnly, setReadOnly] = useState(false)
  const api = useSlider({ defaultValue: [40], disabled, readOnly })
  return (
    <Stack>
      <SliderView api={api} />
      <Row>
        <Ghost aria-pressed={disabled} onClick={() => setDisabled((v) => !v)}>
          disabled
        </Ghost>
        <Ghost aria-pressed={readOnly} onClick={() => setReadOnly((v) => !v)}>
          readOnly
        </Ghost>
      </Row>
    </Stack>
  )
}

export function SliderInvalid() {
  const [value, setValue] = useState([90])
  const invalid = value[0] > 80
  const api = useSlider({
    value,
    invalid,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <SliderView api={api} valueText={percent(value[0])} />
      {invalid && (
        <span className={styles.Hint} data-invalid="">
          Volume above 80% can damage hearing
        </span>
      )}
    </Stack>
  )
}

export function SliderRtl() {
  const api = useSlider({ dir: "rtl", defaultValue: [30] })
  return (
    <div dir="rtl">
      <SliderView api={api} label="مستوى الصوت" />
    </div>
  )
}

export const sliderExamples = {
  SliderDefaultValue,
  SliderControlled,
  SliderStep,
  SliderValueChange,
  SliderValueText,
  SliderMarks,
  SliderRange,
  SliderRangeMinSteps,
  SliderThumbCollision,
  SliderVertical,
  SliderOrigin,
  SliderThumbAlignment,
  SliderLogScale,
  SliderDraggingIndicator,
  SliderDisabledThumb,
  SliderFocusChange,
  SliderForm,
  SliderDisabledReadOnly,
  SliderInvalid,
  SliderRtl,
}
