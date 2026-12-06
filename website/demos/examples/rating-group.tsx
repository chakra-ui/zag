import * as rating from "@zag-js/rating-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/rating-group.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

const words = ["Terrible", "Poor", "Okay", "Good", "Excellent"]

const describe = (value: number) =>
  value > 0 ? words[Math.ceil(value) - 1] : "Not rated"

function useRating(props: Partial<rating.Props> = {}) {
  const service = useMachine(rating.machine, { id: useId(), ...props })
  return rating.connect(service, normalizeProps)
}

function Rating(props: {
  api: rating.Api
  label?: string
  children?: React.ReactNode
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {props.label && (
        <label className={styles.Label} {...api.getLabelProps()}>
          {props.label}
        </label>
      )}
      <div className={styles.Row}>
        <div className={styles.Control} {...api.getControlProps()}>
          {api.items.map((index) => (
            <span
              key={index}
              className={styles.Item}
              {...api.getItemProps({ index })}
            >
              <Star />
            </span>
          ))}
        </div>
        {props.children}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

export function RatingControlled() {
  const [value, setValue] = useState(4)
  const api = useRating({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Rating api={api} label="Rate your stay">
        <span className={styles.Text}>{describe(value)}</span>
      </Rating>
      <Ghost onClick={() => setValue(-1)}>Clear rating</Ghost>
    </Stack>
  )
}

export function RatingValueChange() {
  const [value, setValue] = useState<number | null>(null)
  const api = useRating({
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Rating api={api} label="Rate this answer" />
      <Log label="onValueChange" value={show(value)} />
    </Stack>
  )
}

export function RatingHoverChange() {
  const [hovered, setHovered] = useState(-1)
  const api = useRating({
    defaultValue: 3,
    onHoverChange: (details) => setHovered(details.hoveredValue),
  })
  const shown = hovered > 0 ? hovered : api.value
  return (
    <Rating api={api} label="Rate the driver">
      <span className={styles.Text} data-preview={hovered > 0 || undefined}>
        {describe(shown)}
      </span>
    </Rating>
  )
}

export function RatingHalf() {
  const [value, setValue] = useState(3.5)
  const api = useRating({
    allowHalf: true,
    defaultValue: 3.5,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Rating api={api} label="Rate this recipe">
      <span className={styles.Text}>{value.toFixed(1)}</span>
    </Rating>
  )
}

export function RatingReadOnly() {
  const api = useRating({ readOnly: true, allowHalf: true, defaultValue: 4.5 })
  return (
    <Rating api={api} label="Customer reviews">
      <span className={styles.Text}>
        4.5 <span className={styles.Muted}>· 1,284 reviews</span>
      </span>
    </Rating>
  )
}

export function RatingForm() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const api = useRating({ name: "score" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(String(data.get("score")))
      }}
      onReset={() => setSubmitted(null)}
    >
      <Stack>
        <Rating api={api} label="How likely are you to recommend us?" />
        <Row>
          <Button type="submit">Send feedback</Button>
          <Ghost type="reset">Reset</Ghost>
        </Row>
        <Log label="score" value={show(submitted)} />
      </Stack>
    </form>
  )
}

function Star() {
  const d =
    "M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"
  return (
    <svg viewBox="0 0 24 24" className={styles.Star} aria-hidden>
      <path d={d} className={styles.StarTrack} />
      <path d={d} className={styles.StarFill} />
    </svg>
  )
}
