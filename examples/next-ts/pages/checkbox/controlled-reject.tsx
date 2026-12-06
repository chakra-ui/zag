import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"

export default function Page() {
  const [checked, setChecked] = useState<checkbox.CheckedState>(false)
  const [requested, setRequested] = useState<string>()
  const service = useMachine(checkbox.machine, {
    id: useId(),
    name: "choice",
    value: "yes",
    checked,
    onCheckedChange({ checked }) {
      setRequested(String(checked))
    },
  })
  const api = checkbox.connect(service, normalizeProps)

  return (
    <main>
      <form>
        <label {...api.getRootProps()}>
          <span {...api.getLabelProps()}>Choice</span>
          <input {...api.getHiddenInputProps()} data-testid="hidden-input" />
          <span {...api.getControlProps()} />
        </label>
        <output data-testid="requested">{requested}</output>
        <button type="button" onClick={() => setChecked(true)}>
          Set checked
        </button>
        <button type="button" onClick={() => setChecked("indeterminate")}>
          Set indeterminate
        </button>
      </form>
    </main>
  )
}
