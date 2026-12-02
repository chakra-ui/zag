<script lang="ts">
  import * as radio from "@zag-js/radio-group"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { radioControls, radioData } from "@zag-js/shared"
  import { serializeForm } from "@zag-js/dom-query/form"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import Toolbar from "#lib/components/toolbar.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import "@styles/radio-group.css"

  const controls = useControls(radioControls)

  const id = $props.id()
  const service = useMachine(
    radio.machine,
    controls.mergeProps<radio.Props>({
      id,
      name: "fruit",
    }),
  )

  const api = $derived(radio.connect(service, normalizeProps))
</script>

<main class="radio">
  <form
    onchange={(e) => {
      const result = serializeForm(e.currentTarget)
      console.log(result)
    }}
  >
    <fieldset class="vstack gap-5" disabled={false}>
      <div {...api.getRootProps()}>
        <h3 {...api.getLabelProps()}>Fruits</h3>
        <div {...api.getIndicatorProps()}></div>
        {#each radioData as opt (opt.id)}
          <label data-testid={`radio-${opt.id}`} {...api.getItemProps({ value: opt.id })}>
            <div data-testid={`control-${opt.id}`} {...api.getItemControlProps({ value: opt.id })}></div>
            <span data-testid={`label-${opt.id}`} {...api.getItemTextProps({ value: opt.id })}>
              {opt.label}
            </span>
            <input data-testid={`input-${opt.id}`} {...api.getItemHiddenInputProps({ value: opt.id })} />
          </label>
        {/each}
      </div>

      <div class="hstack">
        <button type="reset">Reset</button>
        <button type="button" onclick={() => api.clearValue()}>Clear</button>
        <button type="button" onclick={() => api.setValue("mango")}>Set to Mangoes</button>
        <button type="button" onclick={() => api.focus()}>Focus</button>
      </div>
    </fieldset>
  </form>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
