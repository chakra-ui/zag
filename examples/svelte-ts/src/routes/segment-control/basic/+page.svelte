<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as segmentedControl from "@zag-js/segmented-control"
  import { segmentControls, radioData } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/segmented-control.css"

  const controls = useControls(segmentControls)

  const id = $props.id()
  const service = useMachine(
    segmentedControl.machine,
    controls.mergeProps<segmentedControl.Props>({
      id,
      name: "fruit",
      orientation: "horizontal",
    }),
  )

  const api = $derived(segmentedControl.connect(service, normalizeProps))
</script>

<main class="segmented-control">
  <div {...api.getRootProps()}>
    <div {...api.getIndicatorProps()}></div>
    {#each radioData as opt}
      <button data-testid={`radio-${opt.id}`} {...api.getItemProps({ value: opt.id })}>
        <span data-testid={`label-${opt.id}`} {...api.getItemTextProps({ value: opt.id })}>
          {opt.label}
        </span>
      </button>
    {/each}
    <input {...api.getHiddenInputProps()} />
  </div>
  <button onclick={api.clearValue}>reset</button>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
