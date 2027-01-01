import { CalendarDate } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { dateInputControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/date-input.css"

export default function Page() {
  const controls = useControls(dateInputControls)
  const service = useMachine(
    dateInput.machine,
    controls.mergeProps<dateInput.Props>({
      id: createUniqueId(),
      defaultValue: [new CalendarDate(2026, 11, 6)],
      unavailable: { weekday: [0, 6] },
    }),
  )

  const api = createMemo(() => dateInput.connect(service, normalizeProps))

  return (
    <>
      <main class="date-input">
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Delivery date (weekdays only)</label>

          <div {...api().getControlProps()}>
            <div {...api().getSegmentGroupProps()}>
              <For keyed={false} each={api().getSegments()}>
                {(segment) => <span {...api().getSegmentProps({ segment: segment() })}>{segment().text}</span>}
              </For>
            </div>
          </div>

          <input {...api().getHiddenInputProps()} />
        </div>

        <output class="date-output">
          <div>Selected: {api().valueAsString.join(", ") || "-"}</div>
          <div>Invalid: {String(api().invalid)}</div>
        </output>
      </main>

      <Toolbar viz controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
