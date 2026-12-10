import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/solid"
import * as zagSwitch from "@zag-js/switch"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import "@styles/switch.css"

export default function Page() {
  const [checked, setChecked] = createSignal(false)
  const [output, setOutput] = createSignal<string | null>(null)

  const id = createUniqueId()
  const service = useMachine(zagSwitch.machine, () => ({
    id,
    name: "notifications",
    checked: checked(),
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => setChecked(details.checked),
  }))
  const api = createMemo(() => zagSwitch.connect(service, normalizeProps))

  return (
    <main>
      <div class="switch-form">
        <p class="hint">State lives in the parent; the switch reports changes.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <label {...api().getRootProps()}>
            <input {...api().getHiddenInputProps()} />
            <span {...api().getControlProps()}>
              <span {...api().getThumbProps()} />
            </span>
            <span {...api().getLabelProps()}>Notifications</span>
          </label>
          <div class="actions">
            <button type="button" onClick={() => setChecked((value) => !value)}>
              Toggle from outside
            </button>
            <button type="submit">Save</button>
          </div>
        </form>
        <p class="hint">checked: {String(checked())}</p>
        <Show when={output()}>
          <pre class="output" data-testid="form-output">
            {output()}
          </pre>
        </Show>
      </div>
    </main>
  )
}
