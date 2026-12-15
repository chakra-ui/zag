import { CalendarDate, JapaneseCalendar, toCalendar } from "@internationalized/date"
import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/date-input.css"

function createCalendar(identifier: string) {
  switch (identifier) {
    case "japanese":
      return new JapaneseCalendar()
    default:
      throw new Error(`Unsupported calendar: ${identifier}`)
  }
}

export default function Page() {
  const service = useMachine(dateInput.machine, {
    id: createUniqueId(),
    locale: "en-US-u-ca-japanese",
    createCalendar,
    defaultValue: [toCalendar(new CalendarDate(2019, 6, 1), new JapaneseCalendar())],
  })

  const api = createMemo(() => dateInput.connect(service, normalizeProps))

  return (
    <>
      <main class="date-input">
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Date</label>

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
          <div>Era: {api().value[0]?.era ?? "-"}</div>
        </output>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
