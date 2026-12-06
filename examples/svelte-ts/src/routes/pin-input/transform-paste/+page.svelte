<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as pinInput from "@zag-js/pin-input"
  import { pinInputControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { serializeForm } from "@zag-js/dom-query/form"
  import "@styles/pin-input.css"

  const controls = useControls(pinInputControls)

  const id = $props.id()
  const service = useMachine(
    pinInput.machine,
    controls.mergeProps<pinInput.Props>({
      name: "test",
      id,
      count: 3,
      autoSubmit: true,
      normalizeValue: (value: string) => value.toUpperCase(),
      onValueInvalid(details: pinInput.ValueInvalidDetails) {
        console.log("invalid:", details.value, "via", details.reason)
      },
    }),
  )

  const api = $derived(pinInput.connect(service, normalizeProps))
</script>

<main class="pin-input">
  <form
    class="vstack gap-4"
    onsubmit={(e) => {
      e.preventDefault()
      const formData = serializeForm(e.currentTarget)
      console.log(formData)
    }}
  >
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Enter code:</label>
      <div {...api.getControlProps()}>
        {#each api.items as index (index)}
          <input data-testid={`input-${index + 1}`} {...api.getInputProps({ index })} />
        {/each}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
    <div class="hstack">
      <button data-testid="clear-button" onclick={api.clearValue}>Clear</button>
      <button onclick={api.focus}>Focus</button>
    </div>
  </form>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} context={["value", "focusedIndex"]} />
</Toolbar>
