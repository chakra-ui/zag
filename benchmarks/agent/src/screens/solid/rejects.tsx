/** @jsxImportSource @solidjs/web */
// The react-zag-rejects page in Solid.
import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/solid"
import * as zagSwitch from "@zag-js/switch"
import { createMemo, createSignal, createUniqueId } from "solid-js"

type Checked = boolean | "indeterminate"

function ControlledSwitch(props: { label: string; checked: boolean; onRequest: (checked: boolean) => void }) {
  const id = createUniqueId()
  const service = useMachine(zagSwitch.machine, () => ({
    id,
    checked: props.checked,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => props.onRequest(details.checked),
  }))
  const api = createMemo(() => zagSwitch.connect(service, normalizeProps))
  return (
    <label {...api().getRootProps()} class="choice">
      <input {...api().getHiddenInputProps()} />
      <span {...api().getControlProps()} class="switch">
        <span {...api().getThumbProps()} class="switch-thumb" />
      </span>
      <span {...api().getLabelProps()}>{props.label}</span>
    </label>
  )
}

function ControlledCheckbox(props: { label: string; checked: Checked; onRequest: (checked: Checked) => void }) {
  const id = createUniqueId()
  const service = useMachine(checkbox.machine, () => ({
    id,
    checked: props.checked,
    onCheckedChange: (details: checkbox.CheckedChangeDetails) => props.onRequest(details.checked),
  }))
  const api = createMemo(() => checkbox.connect(service, normalizeProps))
  return (
    <label {...api().getRootProps()} class="choice">
      <input {...api().getHiddenInputProps()} />
      <span {...api().getControlProps()} class="switch" />
      <span {...api().getLabelProps()}>{props.label}</span>
    </label>
  )
}

function Screen() {
  // Takes true and refuses false
  const [onlyOn, setOnlyOn] = createSignal(false)
  // Answers any change with "indeterminate"
  const [coerced, setCoerced] = createSignal<Checked>(false)

  return (
    <main class="screen">
      <h1>Refused changes</h1>
      <ControlledSwitch label="Always off" checked={false} onRequest={() => {}} />
      <ControlledSwitch label="Only on" checked={onlyOn()} onRequest={(next) => next && setOnlyOn(true)} />
      <ControlledCheckbox label="Coerced" checked={coerced()} onRequest={() => setCoerced("indeterminate")} />
    </main>
  )
}

export { Screen }
