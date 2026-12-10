<script lang="ts">
  import { serializeForm } from "@zag-js/dom-query/form"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as zagSwitch from "@zag-js/switch"
  import "@styles/switch.css"

  let checked = $state(false)
  let output = $state<string | null>(null)

  const id = $props.id()
  const service = useMachine(zagSwitch.machine, () => ({
    id,
    name: "notifications",
    checked,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => {
      checked = details.checked
    },
  }))
  const api = $derived(zagSwitch.connect(service, normalizeProps))
</script>

<main>
  <div class="switch-form">
    <p class="hint">State lives in the parent; the switch reports changes.</p>
    <form
      onsubmit={(e) => {
        e.preventDefault()
        const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
        output = params.toString() || "(no fields sent)"
      }}
    >
      <label {...api.getRootProps()}>
        <input {...api.getHiddenInputProps()} />
        <span {...api.getControlProps()}>
          <span {...api.getThumbProps()}></span>
        </span>
        <span {...api.getLabelProps()}>Notifications</span>
      </label>
      <div class="actions">
        <button type="button" onclick={() => (checked = !checked)}>Toggle from outside</button>
        <button type="submit">Save</button>
      </div>
    </form>
    <p class="hint">checked: {String(checked)}</p>
    {#if output}
      <pre class="output" data-testid="form-output">{output}</pre>
    {/if}
  </div>
</main>
