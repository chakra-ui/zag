<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as tooltip from "@zag-js/tooltip"
  import "@styles/tooltip.css"

  let showTrigger = $state(true)
  let changes = $state<string[]>([])

  const id = $props.id()
  const service = useMachine(tooltip.machine, {
    id,
    onOpenChange({ open }) {
      changes.push(open ? "opened" : "closed")
    },
  })

  const api = $derived(tooltip.connect(service, normalizeProps))
</script>

<main class="tooltip">
  <div class="root">
    {#if showTrigger}
      <button {...api.getTriggerProps()}>Hover me</button>
    {/if}
    <button onclick={() => (showTrigger = false)}>Remove trigger</button>
    <output aria-label="Changes">{changes.join(", ")}</output>
    {#if api.open}
      <Portal>
        <div {...api.getPositionerProps()}>
          <div class="tooltip-content" {...api.getContentProps()}>Tooltip</div>
        </div>
      </Portal>
    {/if}
  </div>
</main>
