<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as editable from "@zag-js/editable"
  import { editableControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/editable.css"

  const controls = useControls(editableControls)
  let text = $state("Hello World")

  const id = $props.id()
  const service = useMachine(
    editable.machine,
    controls.mergeProps<editable.Props>({
      id,
      getValueText: () => text,
      // Save and Cancel keep the edit open until pressed
      onInteractOutside(details) {
        if (details.target instanceof Element && details.target.closest(".editable-actions")) {
          details.preventDefault()
        }
      },
      onCommit: (details) => {
        text = details.text
      },
    }),
  )

  const api = $derived(editable.connect(service, normalizeProps))
</script>

<main class="editable">
  <div>
    <div>
      <input data-testid="input" {...api.getInputProps()} aria-label="Display name" />
      <span data-testid="preview" {...api.getPreviewProps()}>{text}</span>
    </div>
    <div class="editable-actions">
      {#if !api.editing}
        <button data-testid="edit-button" type="button" onclick={() => api.edit()}>Edit</button>
      {/if}
      {#if api.editing}
        <button data-testid="save-button" type="button" onclick={() => api.commit()}>Save</button>
        <button data-testid="cancel-button" type="button" onclick={() => api.cancel()}>Cancel</button>
      {/if}
    </div>
  </div>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
