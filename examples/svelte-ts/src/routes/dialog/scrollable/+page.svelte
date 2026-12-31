<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as dialog from "@zag-js/dialog"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/dialog.css"

  const fields = Array.from({ length: 20 }, (_, index) => `Field ${index + 1}`)

  const id = $props.id()
  const service = useMachine(dialog.machine, { id })
  const api = $derived(dialog.connect(service, normalizeProps))
</script>

<main>
  <button {...api.getTriggerProps()}>Edit profile</button>
  {#if api.open}
    <Portal>
      <div {...api.getBackdropProps()}></div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()} style="overflow: auto; max-height: 320px">
          <h2 {...api.getTitleProps()}>Edit profile</h2>
          <button {...api.getCloseTriggerProps()}>Close</button>
          {#each fields as field (field)}
            <p>
              <label>{field} <input /></label>
            </p>
          {/each}
        </div>
      </div>
    </Portal>
  {/if}
</main>
