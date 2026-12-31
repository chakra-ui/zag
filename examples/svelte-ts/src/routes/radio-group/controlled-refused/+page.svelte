<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as radio from "@zag-js/radio-group"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  const plans = [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ]

  let plan = $state<string | null>("free")
  let submitted = $state("")

  const id = $props.id()
  const service = useMachine(radio.machine, () => ({
    id,
    name: "plan",
    value: plan,
    onValueChange(details) {
      // Enterprise needs a sales call, so the parent refuses it
      if (details.value !== "enterprise") plan = details.value
    },
  }))

  const api = $derived(radio.connect(service, normalizeProps))
</script>

<main class="radio">
  <p>Enterprise needs a sales call, so picking it is refused.</p>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      submitted = String(new FormData(e.currentTarget).get("plan"))
    }}
  >
    <div {...api.getRootProps()}>
      <h3 {...api.getLabelProps()}>Plan</h3>
      {#each plans as item (item.value)}
        <label {...api.getItemProps({ value: item.value })}>
          <div {...api.getItemControlProps({ value: item.value })}></div>
          <span {...api.getItemTextProps({ value: item.value })}>{item.label}</span>
          <input {...api.getItemHiddenInputProps({ value: item.value })} />
        </label>
      {/each}
    </div>
    <button type="submit">Save plan</button>
  </form>
  <output>{submitted && `Submitted: ${submitted}`}</output>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
