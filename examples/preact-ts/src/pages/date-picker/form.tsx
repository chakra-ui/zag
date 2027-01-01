import { CalendarDate } from "@internationalized/date"
import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { datePickerControls } from "@zag-js/shared"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/date-picker.css"

export default function Page() {
  const controls = useControls(datePickerControls)
  const [submitted, setSubmitted] = useState("-")

  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "arrival",
    locale: "en",
    selectionMode: "single",
    inline: true,
    defaultValue: [new CalendarDate(2026, 11, 2)],
    ...controls.context,
  })

  const api = datePicker.connect(service, normalizeProps)

  return (
    <>
      <main className="date-picker">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(JSON.stringify(serializeForm(event.currentTarget)))
          }}
        >
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Arrival date</label>
            <div {...api.getControlProps()}>
              <input {...api.getInputProps()} />
            </div>
            <input {...api.getHiddenInputProps()} />
            <div {...api.getContentProps()}>
              <div>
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
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <button type="submit">Book</button>
            <button type="reset">Reset</button>
          </div>
        </form>

        <output className="date-output">Submitted: {submitted}</output>
      </main>

      <Toolbar viz controls={controls.ui}>
        <StateVisualizer state={service} omit={["weeks"]} />
      </Toolbar>
    </>
  )
}
