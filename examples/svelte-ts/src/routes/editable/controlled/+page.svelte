<script lang="ts">
  import * as editable from "@zag-js/editable"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/editable.css"

  let text = $state("Hello World")
  let editingValue = $state<string | null>(null)

  const id = $props.id()
  const service = useMachine(editable.machine, () => ({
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
    editingValue,
    onEditingValueChange(details) {
      editingValue = details.editingValue
    },
  }))

  const api = $derived(editable.connect(service, normalizeProps))
</script>

<main class="editable">
  <div>
    <div>
      <input data-testid="input" {...api.getInputProps()} />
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
