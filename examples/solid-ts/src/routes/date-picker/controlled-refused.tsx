import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/date-picker.css"

export default function Page() {
  const [value, setValue] = createSignal<datePicker.DateValue[]>([])

  const id = createUniqueId()
  const service = useMachine(datePicker.machine, () => ({
    id,
    locale: "en-US",
    value: value(),
    // The owner refuses dates before 2025, and clearing
    onValueChange: (details) => {
      if (details.value[0]?.year >= 2025) setValue(details.value)
    },
  }))

  const api = createMemo(() => datePicker.connect(service, normalizeProps))

  return (
    <main class="date-picker">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Start date (2025 or later)</label>
        <div {...api().getControlProps()}>
          <input {...api().getInputProps()} />
        </div>
      </div>
      <output class="date-output">Selected: {api().valueAsString.join(", ") || "-"}</output>
    </main>
  )
}
