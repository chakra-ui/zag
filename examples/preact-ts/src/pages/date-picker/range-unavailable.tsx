import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { datePickerRangeUnavailableControls } from "@zag-js/shared"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/date-picker.css"

export default function Page() {
  const controls = useControls(datePickerRangeUnavailableControls)
  const service = useMachine(datePicker.machine, {
    id: useId(),
    name: "date[]",
    locale: "en",
    numOfMonths: 2,
    selectionMode: "range",
    defaultFocusedValue: datePicker.parse("2025-06-02"),
    unavailable: [{ weekday: [0, 6] }, datePicker.parse("2025-06-18")],
    ...controls.context,
  })

  const api = datePicker.connect(service, normalizeProps)
  const offset = api.getOffset({ months: 1 })

  return (
    <>
      <main className="date-picker">
        <div>
          <button>Outside Element</button>
        </div>
        <p>{`Visible range: ${api.visibleRangeText.formatted}`}</p>

        <output className="date-output">
          <div>Selected: {api.valueAsString.join(", ") ?? "-"}</div>
          <div>Focused: {api.focusedValueAsString}</div>
        </output>

        <div {...api.getControlProps()}>
          <input {...api.getInputProps({ index: 0 })} />
          <input {...api.getInputProps({ index: 1 })} />
          <button {...api.getClearTriggerProps()}>❌</button>
          <button {...api.getTriggerProps()}>🗓</button>
        </div>

        <button {...api.getPresetTriggerProps({ value: datePicker.parse(["2025-06-02", "2025-06-06"]) })}>
          Work week
        </button>
        <button {...api.getPresetTriggerProps({ value: datePicker.parse(["2025-06-02", "2025-06-10"]) })}>
          Two weeks
        </button>

        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div style={{ marginBottom: "20px" }}>
              <select {...api.getMonthSelectProps()}>
                {api.getMonths().map((month, i) => (
                  <option key={i} value={i + 1} disabled={month.disabled}>
                    {month.label}
                  </option>
                ))}
              </select>

              <select {...api.getYearSelectProps()}>
                {api.getYears().map((year, i) => (
                  <option key={i} value={year.value} disabled={year.disabled}>
                    {year.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div {...api.getViewControlProps({ view: "year" })}>
                <button {...api.getPreviousTriggerProps()}>Prev</button>

                <span>
                  {api.visibleRangeText.start} - {api.visibleRangeText.end}
                </span>

                <button {...api.getNextTriggerProps()}>Next</button>
              </div>

              <div style={{ display: "flex", gap: "24px" }}>
                <table {...api.getTableProps({ id: useId() })}>
                  <thead {...api.getTableHeaderProps()}>
                    <tr {...api.getTableRowProps()}>
                      {api.weekDays.map((day, i) => (
                        <th scope="col" key={i} aria-label={day.long}>
                          {day.narrow}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody {...api.getTableBodyProps()}>
                    {api.weeks.map((week, i) => (
                      <tr key={i} {...api.getTableRowProps()}>
                        {week.map((value, i) => (
                          <td key={i} {...api.getDayTableCellProps({ value })}>
                            <div {...api.getDayTableCellTriggerProps({ value })}>{value.day}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table {...api.getTableProps({ id: useId() })}>
                  <thead {...api.getTableHeaderProps()}>
                    <tr {...api.getTableRowProps()}>
                      {api.weekDays.map((day, i) => (
                        <th scope="col" key={i} aria-label={day.long}>
                          {day.narrow}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody {...api.getTableBodyProps()}>
                    {offset.weeks.map((week, i) => (
                      <tr key={i} {...api.getTableRowProps()}>
                        {week.map((value, i) => (
                          <td key={i} {...api.getDayTableCellProps({ value, visibleRange: offset.visibleRange })}>
                            <div {...api.getDayTableCellTriggerProps({ value, visibleRange: offset.visibleRange })}>
                              {value.day}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ minWidth: "80px", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <b>Presets</b>
                  <button {...api.getPresetTriggerProps({ value: "last3Days" })}>Last 3 Days</button>
                  <button {...api.getPresetTriggerProps({ value: "last7Days" })}>Last 7 Days</button>
                  <button {...api.getPresetTriggerProps({ value: "last14Days" })}>Last 14 Days</button>
                  <button {...api.getPresetTriggerProps({ value: "last30Days" })}>Last 30 Days</button>
                  <button {...api.getPresetTriggerProps({ value: "last90Days" })}>Last 90 Days</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Toolbar viz controls={controls.ui}>
        <StateVisualizer state={service} omit={["weeks"]} />
      </Toolbar>
    </>
  )
}
