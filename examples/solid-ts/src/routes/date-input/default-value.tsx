import { CalendarDate } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { serializeForm } from "@zag-js/dom-query/form"
import { dateInputControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/date-input.css"

export default function Page() {
  const controls = useControls(dateInputControls)
  const [submitted, setSubmitted] = createSignal("-")

  const service = useMachine(
    dateInput.machine,
    controls.mergeProps<dateInput.Props>({
      id: createUniqueId(),
      name: "arrival",
      defaultValue: [new CalendarDate(2026, 11, 2)],
    }),
  )

  const api = createMemo(() => dateInput.connect(service, normalizeProps))

  return (
    <>
      <main class="date-input">
        <form
          class="date-input-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(JSON.stringify(serializeForm(event.currentTarget)))
          }}
        >
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Arrival date</label>

            <div {...api().getControlProps()}>
              <div {...api().getSegmentGroupProps()}>
                <For keyed={false} each={api().getSegments()}>
                  {(segment) => <span {...api().getSegmentProps({ segment: segment() })}>{segment().text}</span>}
                </For>
              </div>
            </div>

            <input {...api().getHiddenInputProps()} />
          </div>
          <button type="submit">Book</button>
          <button type="reset">Reset</button>
        </form>

        <output class="date-output">Submitted: {submitted()}</output>
      </main>

      <Toolbar viz controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
