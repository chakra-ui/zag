<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as tooltip from "@zag-js/tooltip"
  import type { HTMLAttributes } from "svelte/elements"
  import "@styles/tooltip.css"

  const rowId = $props.id()
  const rowService = useMachine(tooltip.machine, { id: rowId })
  const downloadService = useMachine(tooltip.machine, { id: `${rowId}-download` })

  const row = $derived(tooltip.connect(rowService, normalizeProps))
  const download = $derived(tooltip.connect(downloadService, normalizeProps))
</script>

<main class="tooltip">
  <div class="root">
    <div
      role="group"
      aria-label="Report.pdf"
      tabindex="0"
      style="width: 320px; padding: 12px; display: flex; justify-content: space-between"
      {...row.getTriggerProps() as HTMLAttributes<HTMLDivElement>}
    >
      Report.pdf
      <button {...download.getTriggerProps()}>Download</button>
      {#if download.open}
        <Portal>
          <div {...download.getPositionerProps()}>
            <div class="tooltip-content" {...download.getContentProps()}>Save a copy</div>
          </div>
        </Portal>
      {/if}
    </div>
    <button>Share</button>
    {#if row.open}
      <Portal>
        <div {...row.getPositionerProps()}>
          <div class="tooltip-content" {...row.getContentProps()}>Edited yesterday</div>
        </div>
      </Portal>
    {/if}
  </div>
</main>
