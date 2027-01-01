<script lang="ts">
  import * as dialog from "@zag-js/dialog"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/dialog.css"

  interface Props {
    popup: Document
  }

  const { popup }: Props = $props()

  const id = $props.id()
  const service = useMachine(dialog.machine, { id, getRootNode: () => popup })
  const api = $derived(dialog.connect(service, normalizeProps))
</script>

<main>
  <button {...api.getTriggerProps()}>Open dialog</button>
  {#if api.open}
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>
        <h2 {...api.getTitleProps()}>Edit profile</h2>
        <input aria-label="Name" />
        <button {...api.getCloseTriggerProps()}>Close</button>
      </div>
    </div>
  {/if}
</main>
