import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import * as field from "@zag-js/field"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Portal } from "@solidjs/web"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/date-picker.css"
import "@styles/field.css"

const min = datePicker.parse("2026-11-02")
const max = datePicker.parse("2026-12-18")
const weekends = { weekday: [0, 6] }

function Calendar(props: { api: datePicker.Api }) {
  const api = () => props.api
  return (
    <Portal>
      <div {...api().getPositionerProps()}>
        <div {...api().getContentProps()}>
          <div {...api().getViewControlProps()}>
            <button type="button" {...api().getPreviousTriggerProps()}>
              Prev
            </button>
            <span>{api().visibleRangeText.start}</span>
            <button type="button" {...api().getNextTriggerProps()}>
              Next
            </button>
          </div>
          <table {...api().getTableProps({ view: "day" })}>
            <thead {...api().getTableHeaderProps({ view: "day" })}>
              <tr {...api().getTableRowProps({ view: "day" })}>
                <For keyed={false} each={api().weekDays}>
                  {(day) => (
                    <th scope="col" aria-label={day().long}>
                      {day().narrow}
                    </th>
                  )}
                </For>
              </tr>
            </thead>
            <tbody {...api().getTableBodyProps({ view: "day" })}>
              <For keyed={false} each={api().weeks}>
                {(week) => (
                  <tr {...api().getTableRowProps({ view: "day" })}>
                    <For keyed={false} each={week()}>
                      {(value) => (
                        <td {...api().getDayTableCellProps({ value: value() })}>
                          <div {...api().getDayTableCellTriggerProps({ value: value() })}>{value().day}</div>
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
    </Portal>
  )
}

function ArrivalPicker() {
  const service = useMachine(datePicker.machine, {
    id: createUniqueId(),
    name: "arrival",
    locale: "en-US",
    min,
    max,
    unavailable: weekends,
  })
  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <div {...api().getRootProps()}>
      <label {...api().getLabelProps()}>Arrival</label>
      <div {...api().getControlProps()}>
        <input {...api().getInputProps()} aria-describedby="arrival-hint arrival-error" />
        <button type="button" {...api().getTriggerProps()}>
          🗓
        </button>
      </div>
      <input {...api().getHiddenInputProps()} />
      <p id="arrival-hint">Weekdays only, as {api().getFormatHint()}</p>
      <p id="arrival-error">{api().getInputError()}</p>
      <Calendar api={api()} />
    </div>
  )
}

function StayPicker() {
  const service = useMachine(datePicker.machine, {
    id: createUniqueId(),
    locale: "en-US",
    selectionMode: "range",
    min,
    max,
  })
  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <div {...api().getRootProps()}>
      <label {...api().getLabelProps({ index: 0 })}>Check-in</label>
      <label {...api().getLabelProps({ index: 1 })}>Check-out</label>
      <div {...api().getControlProps()}>
        <input {...api().getInputProps({ index: 0 })} aria-describedby="check-in-error" />
        <input {...api().getInputProps({ index: 1 })} aria-describedby="check-out-error" />
        <button type="button" {...api().getTriggerProps()}>
          🗓
        </button>
      </div>
      <input {...api().getHiddenInputProps({ index: 0, name: "checkIn" })} />
      <input {...api().getHiddenInputProps({ index: 1, name: "checkOut" })} />
      <p id="check-in-error">{api().getInputError({ index: 0 })}</p>
      <p id="check-out-error">{api().getInputError({ index: 1 })}</p>
      <Calendar api={api()} />
    </div>
  )
}

function DinnerField() {
  const fieldService = useMachine(field.machine, { id: createUniqueId(), validationMode: "onBlur" })
  const fieldApi = createMemo(() => field.connect(fieldService, normalizeProps))
  const id = createUniqueId()
  const service = useMachine(datePicker.machine, () => ({
    id,
    name: "dinner",
    locale: "en-US",
    min,
    max,
    field: fieldApi(),
  }))
  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <div {...fieldApi().getRootProps()}>
      <label {...fieldApi().getLabelProps()}>Dinner</label>
      <div {...api().getRootProps()}>
        <div {...api().getControlProps()}>
          <input {...api().getInputProps()} />
          <button type="button" {...api().getTriggerProps()}>
            🗓
          </button>
        </div>
        <input {...api().getHiddenInputProps()} />
      </div>
      <span {...fieldApi().getHelperTextProps()}>{api().getFormatHint()}</span>
      <span {...fieldApi().getErrorTextProps()}>{fieldApi().errors[0]}</span>
      <Calendar api={api()} />
    </div>
  )
}

export default function Page() {
  const [submitted, setSubmitted] = createSignal("-")
  return (
    <main class="date-picker">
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
      <output class="date-output">Submitted: {submitted()}</output>
    </main>
  )
}
