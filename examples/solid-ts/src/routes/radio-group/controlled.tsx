import { serializeForm } from "@zag-js/dom-query/form"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import "@styles/radio-group.css"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
]

export default function Page() {
  const [plan, setPlan] = createSignal<string | null>("free")
  const [output, setOutput] = createSignal<string | null>(null)

  const id = createUniqueId()
  const service = useMachine(radio.machine, () => ({
    id,
    name: "plan",
    value: plan(),
    onValueChange: (details: radio.ValueChangeDetails) => {
      setPlan(details.value)
    },
  }))
  const api = createMemo(() => radio.connect(service, normalizeProps))

  return (
    <main>
      <div class="radio-form">
        <p class="hint">State lives in the parent; the group reports changes.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
            setOutput(params.toString() || "(no fields sent)")
          }}
        >
          <div {...api().getRootProps()}>
            <span {...api().getLabelProps()}>Plan</span>
            <For each={plans}>
              {(item) => (
                <label {...api().getItemProps({ value: item.value })}>
                  <div {...api().getItemControlProps({ value: item.value })} />
                  <span {...api().getItemTextProps({ value: item.value })}>{item.label}</span>
                  <input {...api().getItemHiddenInputProps({ value: item.value })} />
                </label>
              )}
            </For>
          </div>
          <div class="actions">
            <button type="button" onClick={() => setPlan("enterprise")}>
              Set Enterprise from outside
            </button>
            <button type="submit">Save plan</button>
          </div>
        </form>
        <p class="hint">plan: {String(plan())}</p>
        <Show when={output()}>
          <pre class="output" data-testid="form-output">
            {output()}
          </pre>
        </Show>
      </div>
    </main>
  )
}
