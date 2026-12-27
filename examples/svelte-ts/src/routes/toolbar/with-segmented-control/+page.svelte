<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import ControlsPanel from "#lib/components/toolbar.svelte"
  import * as segmentedControl from "@zag-js/segmented-control"
  import { mergeProps, normalizeProps, useMachine } from "@zag-js/svelte"
  import * as toolbar from "@zag-js/toolbar"
  import "@styles/toolbar.css"
  import "@styles/segmented-control.css"

  const views = [
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
    { value: "calendar", label: "Calendar" },
  ]

  const id = $props.id()
  const service = useMachine(toolbar.machine, { id })
  const api = $derived(toolbar.connect(service, normalizeProps))

  const viewService = useMachine(segmentedControl.machine, () => ({
    id: `${id}-view`,
    toolbar: api,
    defaultValue: "board",
  }))
  const viewApi = $derived(segmentedControl.connect(viewService, normalizeProps))
</script>

<main class="toolbar">
  <div {...api.getRootProps()} aria-label="Project">
    <button {...api.getItemProps({ value: "filter" })}>Filter</button>
    <button {...api.getItemProps({ value: "sort" })}>Sort</button>

    <div {...api.getSeparatorProps()}></div>

    <div {...viewApi.getRootProps()} aria-label="View">
      <div {...viewApi.getIndicatorProps()}></div>
      {#each views as view (view.value)}
        <button {...mergeProps(viewApi.getItemProps({ value: view.value }), api.getItemProps({ value: view.value }))}>
          <span {...viewApi.getItemTextProps({ value: view.value })}>{view.label}</span>
        </button>
      {/each}
    </div>

    <div {...api.getSeparatorProps()}></div>

    <button {...api.getItemProps({ value: "share" })}>Share</button>
  </div>
</main>

<ControlsPanel>
  <StateVisualizer state={service} />
</ControlsPanel>
