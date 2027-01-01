import {
  getLocalTimeZone,
  PersianCalendar,
  today,
} from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../../styles/machines/date-input.module.css"
import { Button, Ghost, Log, Logs, Row, show, Stack } from "./shared"

function useDateInput(props: Partial<dateInput.Props> = {}) {
  const service = useMachine(dateInput.machine, {
    id: useId(),
    locale: "en-US",
    ...props,
  })
  return dateInput.connect(service, normalizeProps)
}

function Segments(props: { api: dateInput.Api; index?: number }) {
  const { api, index } = props
  return (
    <div
      className={styles.SegmentGroup}
      {...api.getSegmentGroupProps({ index })}
    >
      {api.getSegments({ index }).map((segment, i) => (
        <span
          key={i}
          className={styles.Segment}
          {...api.getSegmentProps({ segment, index })}
        >
          {/* Node and the browser disagree on narrow spaces in literals */}
          {segment.type === "literal"
            ? segment.text.replace(/\s/g, " ")
            : segment.text}
        </span>
      ))}
    </div>
  )
}

function Field(props: { api: dateInput.Api; label?: string }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Date"}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <Segments api={api} />
      </div>
    </div>
  )
}

export function DateInputControlled() {
  const [value, setValue] = useState<dateInput.DateValue[]>([
    dateInput.parse("2024-01-15"),
  ])
  const api = useDateInput({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack align="center">
      <Field api={api} />
      <Row>
        <Ghost onClick={() => setValue([today(getLocalTimeZone())])}>
          Today
        </Ghost>
        <Ghost onClick={() => setValue([])}>Clear</Ghost>
      </Row>
      <Log label="value" value={show(value.map((date) => date.toString()))} />
    </Stack>
  )
}

export function DateInputValueChange() {
  const [value, setValue] = useState<string[]>([])
  const api = useDateInput({
    onValueChange: (details) => setValue(details.valueAsString),
  })
  return (
    <Stack align="center">
      <Field api={api} />
      <Log label="valueAsString" value={show(value)} />
    </Stack>
  )
}

export function DateInputMinMax() {
  const api = useDateInput({
    min: dateInput.parse("2024-01-01"),
    max: dateInput.parse("2024-12-31"),
    defaultValue: [dateInput.parse("2024-06-15")],
  })
  return (
    <Stack align="center">
      <Field api={api} label="A date in 2024" />
      <Log
        label="value"
        value={show(api.value.map((date) => date.toString()))}
      />
    </Stack>
  )
}

export function DateInputUnavailable() {
  const api = useDateInput({
    defaultValue: [dateInput.parse("2024-11-02")],
    unavailable: { weekday: [0, 6] },
  })
  return (
    <Stack align="center">
      <Field api={api} label="Delivery date" />
      <Logs>
        <Log label="unavailable" value="weekends" />
        <Log label="invalid" value={String(api.invalid)} />
      </Logs>
    </Stack>
  )
}

export function DateInputDateTime() {
  const api = useDateInput({ granularity: "minute", hourCycle: 24 })
  return (
    <Stack align="center">
      <Field api={api} label="Starts at" />
    </Stack>
  )
}

export function DateInputTime() {
  const api = useDateInput({ maxGranularity: "hour", granularity: "minute" })
  return (
    <Stack align="center">
      <Field api={api} label="Meeting time" />
    </Stack>
  )
}

export function DateInputRange() {
  const api = useDateInput({ selectionMode: "range" })
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Trip dates
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <Segments api={api} index={0} />
          <span className={styles.RangeSeparator}>–</span>
          <Segments api={api} index={1} />
        </div>
      </div>
    </Stack>
  )
}

export function DateInputLocale() {
  const value = [dateInput.parse("2024-01-15")]
  const us = useDateInput({ defaultValue: value })
  const uk = useDateInput({ locale: "en-GB", defaultValue: value })
  const de = useDateInput({ locale: "de-DE", defaultValue: value })
  return (
    <div className={styles.Fields}>
      <Field api={us} label="en-US" />
      <Field api={uk} label="en-GB" />
      <Field api={de} label="de-DE" />
    </div>
  )
}

export function DateInputCalendar() {
  const api = useDateInput({
    locale: "fa-IR",
    createCalendar: () => new PersianCalendar(),
    defaultValue: [dateInput.parse("2026-03-21")],
  })
  return (
    <Stack align="center">
      <Field api={api} label="تاریخ" />
      <Logs>
        <Log label="calendar" value="persian" />
        <Log
          label="value"
          value={api.valueAsDate[0]?.toLocaleDateString("en-US") ?? "—"}
        />
      </Logs>
    </Stack>
  )
}

export function DateInputStates() {
  const value = [dateInput.parse("2024-01-15")]
  const disabled = useDateInput({ disabled: true, defaultValue: value })
  const readOnly = useDateInput({ readOnly: true, defaultValue: value })
  const invalid = useDateInput({ invalid: true, defaultValue: value })
  return (
    <div className={styles.Fields}>
      <Field api={disabled} label="Disabled" />
      <Field api={readOnly} label="Read-only" />
      <Field api={invalid} label="Invalid" />
    </div>
  )
}

export function DateInputForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = useDateInput({
    name: "birthDate",
    required: true,
    defaultValue: [dateInput.parse("1990-07-04")],
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        setSubmitted(show(formData.get("birthDate")))
      }}
      onReset={() => setSubmitted("—")}
    >
      <Stack align="center">
        <Field api={api} label="Birth date" />
        <input {...api.getHiddenInputProps()} />
        <Row>
          <Ghost type="reset">Reset</Ghost>
          <Button type="submit">Submit</Button>
        </Row>
        <Log label="birthDate" value={submitted} />
      </Stack>
    </form>
  )
}

export function DateInputFocus() {
  const api = useDateInput({ defaultValue: [dateInput.parse("2024-12-25")] })
  return (
    <Stack align="center">
      <Field api={api} label="Publish on" />
      <Row>
        <Ghost onClick={() => api.focus({ segment: "month" })}>Month</Ghost>
        <Ghost onClick={() => api.focus({ segment: "day" })}>Day</Ghost>
        <Ghost onClick={() => api.focus({ segment: "year" })}>Year</Ghost>
      </Row>
    </Stack>
  )
}

export function DateInputSeparators() {
  const api = useDateInput({ defaultValue: [dateInput.parse("2024-01-15")] })
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Start date
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <div className={styles.SegmentGroup} {...api.getSegmentGroupProps()}>
            {api.getSegments().map((segment, i) => (
              <span
                key={i}
                className={styles.Segment}
                {...api.getSegmentProps({ segment })}
              >
                {segment.type === "literal" ? "–" : segment.text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Stack>
  )
}

export function DateInputTranslations() {
  const api = useDateInput({
    translations: {
      placeholder: () => ({
        year: "yyyy",
        month: "mm",
        day: "dd",
        hour: "hh",
        minute: "mm",
        second: "ss",
        dayPeriod: "AM",
        era: "AD",
      }),
    },
  })
  return (
    <Stack align="center">
      <Field api={api} />
    </Stack>
  )
}
