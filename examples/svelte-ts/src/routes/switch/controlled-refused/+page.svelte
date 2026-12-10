<script lang="ts">
  import { serializeForm } from "@zag-js/dom-query/form"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as zagSwitch from "@zag-js/switch"
  import "@styles/switch.css"

  // Can be turned on, never off
  let twoFactor = $state(false)
  // Not on this plan: turning it on is refused
  const beta = false
  let output = $state<string | null>(null)

  const id = $props.id()

  const twoFactorService = useMachine(zagSwitch.machine, () => ({
    id: `${id}-two-factor`,
    name: "twoFactor",
    checked: twoFactor,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => {
      if (details.checked) twoFactor = true
    },
  }))
  const twoFactorApi = $derived(zagSwitch.connect(twoFactorService, normalizeProps))

  const betaService = useMachine(zagSwitch.machine, () => ({
    id: `${id}-beta`,
    name: "beta",
    checked: beta,
    onCheckedChange: () => {},
  }))
  const betaApi = $derived(zagSwitch.connect(betaService, normalizeProps))
</script>

<main>
  <div class="switch-form">
    <p class="hint">Two-factor can't be turned off once on. Beta features aren't on this plan.</p>
    <form
      onsubmit={(e) => {
        e.preventDefault()
        const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
        output = params.toString() || "(no fields sent)"
      }}
    >
      <label {...twoFactorApi.getRootProps()}>
        <input {...twoFactorApi.getHiddenInputProps()} />
        <span {...twoFactorApi.getControlProps()}>
          <span {...twoFactorApi.getThumbProps()}></span>
        </span>
        <span {...twoFactorApi.getLabelProps()}>Two-factor authentication</span>
      </label>
      <label {...betaApi.getRootProps()}>
        <input {...betaApi.getHiddenInputProps()} />
        <span {...betaApi.getControlProps()}>
          <span {...betaApi.getThumbProps()}></span>
        </span>
        <span {...betaApi.getLabelProps()}>Beta features</span>
      </label>
      <div class="actions">
        <button type="submit">Save</button>
      </div>
    </form>
    <p class="hint">twoFactor: {String(twoFactor)}, beta: {String(beta)}</p>
    {#if output}
      <pre class="output" data-testid="form-output">{output}</pre>
    {/if}
  </div>
</main>
