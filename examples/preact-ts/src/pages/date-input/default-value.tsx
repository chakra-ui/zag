import { CalendarDate } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { dateInputControls } from "@zag-js/shared"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/date-input.css"

export default function Page() {
  const controls = useControls(dateInputControls)
  const [submitted, setSubmitted] = useState("-")

  const service = useMachine(dateInput.machine, {
    id: useId(),
    name: "arrival",
    defaultValue: [new CalendarDate(2026, 11, 2)],
    ...controls.context,
  })

  const api = dateInput.connect(service, normalizeProps)

  return (
    <>
      <main className="date-input">
        <form
          className="date-input-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(JSON.stringify(serializeForm(event.currentTarget)))
          }}
        >
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Arrival date</label>
            <div {...api.getControlProps()}>
              <div {...api.getSegmentGroupProps()}>
                {api.getSegments().map((segment, i) => (
                  <span key={i} {...api.getSegmentProps({ segment })}>
                    {segment.text}
                  </span>
                ))}
              </div>
            </div>
            <input {...api.getHiddenInputProps()} />
          </div>
          <button type="submit">Book</button>
          <button type="reset">Reset</button>
        </form>

        <output className="date-output">Submitted: {submitted}</output>
      </main>

      <Toolbar viz controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
