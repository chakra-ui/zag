<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as numberInput from "@zag-js/number-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  const id = $props.id()
  const service = useMachine(numberInput.machine, { id, locale: "sv-SE" })

  const api = $derived(numberInput.connect(service, normalizeProps))
</script>

<main>
  <div {...api.getRootProps()}>
    <div data-testid="scrubber" {...api.getScrubberProps()}></div>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label data-testid="label" {...api.getLabelProps()}>Weight (Swedish):</label>
    <div {...api.getControlProps()}>
      <button data-testid="dec-button" {...api.getDecrementTriggerProps()}>DEC</button>
      <input data-testid="input" {...api.getInputProps()} />
      <button data-testid="inc-button" {...api.getIncrementTriggerProps()}>INC</button>
    </div>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} omit={["formatter", "parser"]} />
</Toolbar>
