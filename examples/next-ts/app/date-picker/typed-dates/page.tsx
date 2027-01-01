"use client"

import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import * as field from "@zag-js/field"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/date-picker.css"
import "@styles/field.css"

const min = datePicker.parse("2026-11-02")
const max = datePicker.parse("2026-12-18")
const weekends = { weekday: [0, 6] }

function Calendar({ api }: { api: datePicker.Api }) {
  return (
    <Portal>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getViewControlProps()}>
            <button type="button" {...api.getPreviousTriggerProps()}>
              Prev
            </button>
            <span>{api.visibleRangeText.start}</span>
            <button type="button" {...api.getNextTriggerProps()}>
              Next
            </button>
          </div>
          <table {...api.getTableProps({ view: "day" })}>
            <thead {...api.getTableHeaderProps({ view: "day" })}>
              <tr {...api.getTableRowProps({ view: "day" })}>
                {api.weekDays.map((day, i) => (
                  <th scope="col" key={i} aria-label={day.long}>
                    {day.narrow}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody {...api.getTableBodyProps({ view: "day" })}>
              {api.weeks.map((week, i) => (
                <tr key={i} {...api.getTableRowProps({ view: "day" })}>
                  {week.map((value, i) => (
                    <td key={i} {...api.getDayTableCellProps({ value })}>
                      <div {...api.getDayTableCellTriggerProps({ value })}>{value.day}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Portal>
  )
}

function ArrivalPicker() {
  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "arrival",
    locale: "en-US",
    min,
    max,
    unavailable: weekends,
  })
  const api = datePicker.connect(service, normalizeProps)
  const error = api.getInputError()

  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Arrival</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} aria-describedby="arrival-hint arrival-error" />
        <button type="button" {...api.getTriggerProps()}>
          🗓
        </button>
      </div>
      <input {...api.getHiddenInputProps()} />
      <p id="arrival-hint">Weekdays only, as {api.getFormatHint()}</p>
      <p id="arrival-error">{error}</p>
      <Calendar api={api} />
    </div>
  )
}

function StayPicker() {
  const service = useMachine(datePicker.machine, {
    id: useId(),
    locale: "en-US",
    selectionMode: "range",
    min,
    max,
  })
  const api = datePicker.connect(service, normalizeProps)

  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps({ index: 0 })}>Check-in</label>
      <label {...api.getLabelProps({ index: 1 })}>Check-out</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps({ index: 0 })} aria-describedby="check-in-error" />
        <input {...api.getInputProps({ index: 1 })} aria-describedby="check-out-error" />
        <button type="button" {...api.getTriggerProps()}>
          🗓
        </button>
      </div>
      <input {...api.getHiddenInputProps({ index: 0, name: "checkIn" })} />
      <input {...api.getHiddenInputProps({ index: 1, name: "checkOut" })} />
      <p id="check-in-error">{api.getInputError({ index: 0 })}</p>
      <p id="check-out-error">{api.getInputError({ index: 1 })}</p>
      <Calendar api={api} />
    </div>
  )
}

function DinnerField() {
  const fieldService = useMachine(field.machine, { id: useId(), validationMode: "onBlur" })
  const fieldApi = field.connect(fieldService, normalizeProps)
  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "dinner",
    locale: "en-US",
    min,
    max,
    field: fieldApi,
  })
  const api = datePicker.connect(service, normalizeProps)

  return (
    <div {...fieldApi.getRootProps()}>
      <label {...fieldApi.getLabelProps()}>Dinner</label>
      <div {...api.getRootProps()}>
        <div {...api.getControlProps()}>
          <input {...api.getInputProps()} />
          <button type="button" {...api.getTriggerProps()}>
            🗓
          </button>
        </div>
        <input {...api.getHiddenInputProps()} />
      </div>
      <span {...fieldApi.getHelperTextProps()}>{api.getFormatHint()}</span>
      <span {...fieldApi.getErrorTextProps()}>{fieldApi.errors[0]}</span>
      <Calendar api={api} />
    </div>
  )
}

export default function Page() {
  const [submitted, setSubmitted] = useState("-")
  return (
    <main className="date-picker">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(JSON.stringify(serializeForm(event.currentTarget)))
        }}
      >
        <ArrivalPicker />
        <StayPicker />
        <DinnerField />
        <button type="submit">Book</button>
        <button type="reset">Reset</button>
      </form>
      <output className="date-output">Submitted: {submitted}</output>
    </main>
  )
}
