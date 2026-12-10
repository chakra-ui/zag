import { serializeForm } from "@zag-js/dom-query/form"
import { normalizeProps, useMachine } from "@zag-js/solid"
import * as zagSwitch from "@zag-js/switch"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import "@styles/switch.css"

export default function Page() {
  // Can be turned on, never off
  const [twoFactor, setTwoFactor] = createSignal(false)
  // Not on this plan: turning it on is refused
  const beta = false
  const [output, setOutput] = createSignal<string | null>(null)

  const twoFactorId = createUniqueId()
  const twoFactorService = useMachine(zagSwitch.machine, () => ({
    id: twoFactorId,
    name: "twoFactor",
    checked: twoFactor(),
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => {
      if (details.checked) setTwoFactor(true)
    },
  }))
  const twoFactorApi = createMemo(() => zagSwitch.connect(twoFactorService, normalizeProps))

  const betaService = useMachine(zagSwitch.machine, {
    id: createUniqueId(),
    name: "beta",
    checked: beta,
    onCheckedChange: () => {},
  })
  const betaApi = createMemo(() => zagSwitch.connect(betaService, normalizeProps))

  return (
    <main>
      <div class="switch-form">
        <p class="hint">Two-factor can't be turned off once on. Beta features aren't on this plan.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <label {...twoFactorApi().getRootProps()}>
            <input {...twoFactorApi().getHiddenInputProps()} />
            <span {...twoFactorApi().getControlProps()}>
              <span {...twoFactorApi().getThumbProps()} />
            </span>
            <span {...twoFactorApi().getLabelProps()}>Two-factor authentication</span>
          </label>
          <label {...betaApi().getRootProps()}>
            <input {...betaApi().getHiddenInputProps()} />
            <span {...betaApi().getControlProps()}>
              <span {...betaApi().getThumbProps()} />
            </span>
            <span {...betaApi().getLabelProps()}>Beta features</span>
          </label>
          <div class="actions">
            <button type="submit">Save</button>
          </div>
        </form>
        <p class="hint">
          twoFactor: {String(twoFactor())}, beta: {String(beta)}
        </p>
        <Show when={output()}>
          <pre class="output" data-testid="form-output">
            {output()}
          </pre>
        </Show>
      </div>
    </main>
  )
}
