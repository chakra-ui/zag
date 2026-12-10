<script lang="ts">
  import { serializeForm } from "@zag-js/dom-query/form"
  import * as radio from "@zag-js/radio-group"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/radio-group.css"

  const plans = [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ]

  let plan = $state<string | null>("free")
  let output = $state<string | null>(null)

  const id = $props.id()
  const service = useMachine(radio.machine, () => ({
    id,
    name: "plan",
    value: plan,
    onValueChange: (details: radio.ValueChangeDetails) => {
      plan = details.value
    },
  }))
  const api = $derived(radio.connect(service, normalizeProps))
</script>

<main>
  <div class="radio-form">
    <p class="hint">State lives in the parent; the group reports changes.</p>
    <form
      onsubmit={(e) => {
        e.preventDefault()
        const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
        output = params.toString() || "(no fields sent)"
      }}
    >
      <div {...api.getRootProps()}>
        <span {...api.getLabelProps()}>Plan</span>
        {#each plans as item (item.value)}
          <label {...api.getItemProps({ value: item.value })}>
            <div {...api.getItemControlProps({ value: item.value })}></div>
            <span {...api.getItemTextProps({ value: item.value })}>{item.label}</span>
            <input {...api.getItemHiddenInputProps({ value: item.value })} />
          </label>
        {/each}
      </div>
      <div class="actions">
        <button type="button" onclick={() => (plan = "enterprise")}>Set Enterprise from outside</button>
        <button type="submit">Save plan</button>
      </div>
    </form>
    <p class="hint">plan: {String(plan)}</p>
    {#if output}
      <pre class="output" data-testid="form-output">{output}</pre>
    {/if}
  </div>
</main>
