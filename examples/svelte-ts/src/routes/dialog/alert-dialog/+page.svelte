<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as dialog from "@zag-js/dialog"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/dialog.css"

  const id = $props.id()
  const service = useMachine(dialog.machine, { id, role: "alertdialog" })
  const api = $derived(dialog.connect(service, normalizeProps))
</script>

<main>
  <button {...api.getTriggerProps()}>Delete project</button>
  {#if api.open}
    <Portal>
      <div {...api.getBackdropProps()}></div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <h2 {...api.getTitleProps()}>Delete project?</h2>
          <p {...api.getDescriptionProps()}>This removes the project and its files. You can't undo it.</p>
          <button onclick={() => api.setOpen(false)}>Delete</button>
          <button {...api.getCloseTriggerProps()} style="position: static; width: auto">Cancel</button>
        </div>
      </div>
    </Portal>
  {/if}
</main>
