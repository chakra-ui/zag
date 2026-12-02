<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import Presence from "#lib/components/presence.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as popover from "@zag-js/popover"
  import { popoverControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/popover.css"

  const controls = useControls(popoverControls)

  const id = $props.id()
  const pinnedId = `${id}-pinned`
  let panel = $state(false)
  let pinnedPanel = $state(false)

  const service = useMachine(
    popover.machine,
    controls.mergeProps<popover.Props>({
      id,
      persistentElements: [() => document.getElementById(pinnedId)],
    }),
  )

  const api = $derived(popover.connect(service, normalizeProps))

  const panelStyle = "position: fixed; right: 16px; padding: 12px; border: 1px solid; background: white"
</script>

<!-- Both panels mount in their own portal after the popover opens -->
<main class="popover">
  <div data-part="root">
    <button {...api.getTriggerProps()}>Click me</button>

    <Portal>
      <div {...api.getPositionerProps()}>
        <Presence class="popover-content" {...api.getContentProps()}>
          <div {...api.getTitleProps()}>Late portals</div>
          <div data-part="body">
            <button onclick={() => (panel = true)}>Show panel</button>
            <button onclick={() => (pinnedPanel = true)}>Show pinned panel</button>
          </div>
        </Presence>
      </div>
    </Portal>

    {#if panel}
      <Portal>
        <div role="region" aria-label="Panel" style="{panelStyle}; top: 16px">
          <p>Clicking here closes the popover</p>
          <button onclick={() => (panel = false)}>Hide panel</button>
        </div>
      </Portal>
    {/if}

    {#if pinnedPanel}
      <Portal>
        <div id={pinnedId} role="region" aria-label="Pinned panel" style="{panelStyle}; top: 120px">
          <p>A persistent element: clicking here keeps the popover open</p>
          <button onclick={() => (pinnedPanel = false)}>Hide pinned panel</button>
        </div>
      </Portal>
    {/if}
  </div>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
