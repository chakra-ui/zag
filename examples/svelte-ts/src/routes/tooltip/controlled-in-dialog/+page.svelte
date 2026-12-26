<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as dialog from "@zag-js/dialog"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as tooltip from "@zag-js/tooltip"
  import "@styles/dialog.css"
  import "@styles/tooltip.css"

  let open = $state(false)
  let keepOpen = $state(false)
  let showTrigger = $state(true)
  let changes = $state<string[]>([])

  const id = $props.id()
  const dialogService = useMachine(dialog.machine, { id: `${id}-dialog` })
  const tooltipService = useMachine(tooltip.machine, {
    id: `${id}-tooltip`,
    get open() {
      return open
    },
    onOpenChange(details) {
      changes.push(details.open ? "opened" : "closed")
      open = details.open || keepOpen
    },
  })

  const dialogApi = $derived(dialog.connect(dialogService, normalizeProps))
  const tooltipApi = $derived(tooltip.connect(tooltipService, normalizeProps))
</script>

<main class="tooltip">
  <button {...dialogApi.getTriggerProps()}>Open dialog</button>
  {#if dialogApi.open}
    <Portal>
      <div {...dialogApi.getBackdropProps()}></div>
      <div {...dialogApi.getPositionerProps()}>
        <div {...dialogApi.getContentProps()}>
          <h2 {...dialogApi.getTitleProps()}>Edit profile</h2>
          <label>
            <input type="checkbox" bind:checked={keepOpen} />
            Keep open
          </label>
          {#if showTrigger}
            <button {...tooltipApi.getTriggerProps()}>Hover me</button>
          {/if}
          <button onclick={() => (showTrigger = false)}>Remove trigger</button>
          <output aria-label="Changes">{changes.join(", ")}</output>
        </div>
      </div>
    </Portal>
  {/if}
  {#if tooltipApi.open}
    <Portal>
      <div {...tooltipApi.getPositionerProps()}>
        <div class="tooltip-content" {...tooltipApi.getContentProps()}>Tooltip</div>
      </div>
    </Portal>
  {/if}
</main>
