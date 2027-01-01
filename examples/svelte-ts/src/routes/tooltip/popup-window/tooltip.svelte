<script lang="ts">
  import * as tooltip from "@zag-js/tooltip"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/tooltip.css"

  interface Props {
    popup: Document
  }

  const { popup }: Props = $props()

  const id = $props.id()
  const service = useMachine(tooltip.machine, { id, getRootNode: () => popup })
  const api = $derived(tooltip.connect(service, normalizeProps))
</script>

<main>
  <button {...api.getTriggerProps()}>Hover me</button>
  {#if api.open}
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>Tooltip</div>
    </div>
  {/if}
</main>
