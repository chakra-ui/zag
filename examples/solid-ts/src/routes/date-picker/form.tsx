import { CalendarDate } from "@internationalized/date"
import * as datePicker from "@zag-js/date-picker"
import { serializeForm } from "@zag-js/dom-query/form"
import { datePickerControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/date-picker.css"

export default function Page() {
  const controls = useControls(datePickerControls)
  const [submitted, setSubmitted] = createSignal("-")

  const service = useMachine(
    datePicker.machine,
    controls.mergeProps<datePicker.Props>({
      id: createUniqueId(),
      name: "arrival",
      locale: "en",
      selectionMode: "single",
      inline: true,
      defaultValue: [new CalendarDate(2026, 11, 2)],
    }),
  )

  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <>
      <main class="date-picker">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(JSON.stringify(serializeForm(event.currentTarget)))
          }}
        >
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Arrival date</label>
            <div {...api().getControlProps()}>
              <input {...api().getInputProps()} />
            </div>
            <input {...api().getHiddenInputProps()} />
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
          <div style={{ display: "flex", gap: "8px", "margin-top": "12px" }}>
            <button type="submit">Book</button>
            <button type="reset">Reset</button>
          </div>
        </form>

        <output class="date-output">Submitted: {submitted()}</output>
      </main>

      <Toolbar viz controls={controls}>
        <StateVisualizer state={service} omit={["weeks"]} />
      </Toolbar>
    </>
  )
}
