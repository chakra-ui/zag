import * as dateInput from "@zag-js/date-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/date-input.css"

export default function Page() {
  const [value, setValue] = createSignal<dateInput.DateValue[]>([dateInput.parse("2025-06-15")])

  const id = createUniqueId()
  const service = useMachine(dateInput.machine, () => ({
    id,
    locale: "en-US",
    value: value(),
    // The owner refuses December
    onValueChange: (details) => {
      if (details.value[0]?.month !== 12) setValue(details.value)
    },
  }))

  const api = createMemo(() => dateInput.connect(service, normalizeProps))

  return (
    <main class="date-input">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Date (not in December)</label>
        <div {...api().getControlProps()}>
          <div {...api().getSegmentGroupProps()}>
            <For keyed={false} each={api().getSegments()}>
              {(segment) => <span {...api().getSegmentProps({ segment: segment() })}>{segment().text}</span>}
            </For>
          </div>
        </div>
        <input {...api().getHiddenInputProps()} />
      </div>
      <output class="date-output">Selected: {api().valueAsString.join(", ") || "-"}</output>
    </main>
  )
}
