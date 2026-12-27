import * as datePicker from "@zag-js/date-picker"
import { datePickerControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/date-picker.css"

export default function Page() {
  const controls = useControls(datePickerControls)
  const [open, setOpen] = createSignal(false)
  const id = createUniqueId()
  const service = useMachine(
    datePicker.machine,
    controls.mergeProps<datePicker.Props>(() => ({
      id,
      locale: "en",
      selectionMode: "single",
      open: open(),
      onOpenChange(details) {
        setOpen(details.open)
      },
    })),
  )

  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <>
      <main class="date-picker">
        <div>
          <button>Outside Element</button>
        </div>
        <p>{`Visible range: ${api().visibleRangeText.formatted}`}</p>

        <output class="date-output">
          <div>Selected: {api().valueAsString ?? "-"}</div>
          <div>Focused: {api().focusedValueAsString}</div>
        </output>

        <div {...api().getControlProps()}>
          <button onClick={() => setOpen((o) => !o)}>Toggle (external)</button>
          <input {...api().getInputProps({ index: 0 })} />
          <button {...api().getClearTriggerProps()}>❌</button>
          <button {...api().getTriggerProps()}>🗓</button>
        </div>

        <div {...api().getContentProps()}>
          <div style={{ "margin-bottom": "20px" }}>
            <select {...api().getMonthSelectProps()}>
              <For keyed={false} each={api().getMonths()}>
                {(month, i) => (
                  <option value={i + 1} selected={api().focusedValue.month === i + 1}>
                    {month().label}
                  </option>
                )}
              </For>
            </select>

            <select {...api().getYearSelectProps()}>
              <For keyed={false} each={api().getYears()}>
                {(year) => (
                  <option value={year().value} selected={api().focusedValue.year === year().value}>
                    {year().label}
                  </option>
                )}
              </For>
            </select>
          </div>

          <div hidden={api().view !== "day"} style={{ width: "100%" }}>
            <div {...api().getViewControlProps()}>
              <button {...api().getPreviousTriggerProps()}>Prev</button>
              <button
                {...api().getViewTriggerProps()}
                style={{ border: "0", padding: "4px 20px", "border-radius": "4px" }}
              >
                {api().visibleRangeText.start}
              </button>
              <button {...api().getNextTriggerProps()}>Next</button>
            </div>

            <table {...api().getTableProps()}>
              <thead {...api().getTableHeaderProps()}>
                <tr {...api().getTableBodyProps()}>
                  <For keyed={false} each={api().weekDays}>
                    {(day) => (
                      <th scope="col" aria-label={day().long}>
                        {day().narrow}
                      </th>
                    )}
                  </For>
                </tr>
              </thead>
              <tbody {...api().getTableBodyProps()}>
                <For keyed={false} each={api().weeks}>
                  {(week) => (
                    <tr {...api().getTableRowProps()}>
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

          <div style={{ display: "flex", gap: "40px", "margin-top": "24px" }}>
            <div hidden={api().view !== "month"} style={{ width: "100%" }}>
              <div {...api().getViewControlProps({ view: "month" })}>
                <button {...api().getPreviousTriggerProps({ view: "month" })}>Prev</button>
                <button {...api().getViewTriggerProps({ view: "month" })}>{api().visibleRange.start.year}</button>
                <button {...api().getNextTriggerProps({ view: "month" })}>Next</button>
              </div>

              <table {...api().getTableProps({ view: "month", columns: 4 })}>
                <tbody>
                  <For keyed={false} each={api().getMonthsGrid({ columns: 4, format: "short" })}>
                    {(months) => (
                      <tr {...api().getTableBodyProps({ view: "month" })}>
                        <For keyed={false} each={months()}>
                          {(month) => (
                            <td {...api().getMonthTableCellProps(month())}>
                              <div {...api().getMonthTableCellTriggerProps(month())}>{month().label}</div>
                            </td>
                          )}
                        </For>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>

            <div hidden={api().view !== "year"} style={{ width: "100%" }}>
              <div {...api().getViewControlProps({ view: "year" })}>
                <button {...api().getPreviousTriggerProps({ view: "year" })}>Prev</button>
                <span>
                  {api().getDecade().start} - {api().getDecade().end}
                </span>
                <button {...api().getNextTriggerProps({ view: "year" })}>Next</button>
              </div>

              <table {...api().getTableProps({ view: "year", columns: 4 })}>
                <tbody>
                  <For keyed={false} each={api().getYearsGrid({ columns: 4 })}>
                    {(years) => (
                      <tr {...api().getTableBodyProps({ view: "year" })}>
                        <For keyed={false} each={years()}>
                          {(year) => (
                            <td {...api().getYearTableCellProps({ ...year(), columns: 4 })}>
                              <div {...api().getYearTableCellTriggerProps({ ...year(), columns: 4 })}>
                                {year().label}
                              </div>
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
        </div>
      </main>

      <Toolbar viz controls={controls}>
        <StateVisualizer state={service} omit={["weeks"]} />
      </Toolbar>
    </>
  )
}
