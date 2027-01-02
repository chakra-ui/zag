<script lang="ts">
  import * as listbox from "@zag-js/listbox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  const items = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, value: `${i + 1}` }))

  const id = $props.id()
  const service = useMachine(listbox.machine, () => ({
    id,
    collection: listbox.collection({ items }),
  }))

  const api = $derived(listbox.connect(service, normalizeProps))
</script>

<main class="listbox">
  <!-- The list grows past the panel, so the panel scrolls instead of the list -->
  <div class="listbox-panel">
    <p>Something above the list</p>
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Items</label>
      <ul {...api.getContentProps()}>
        {#each items as item (item.value)}
          <li {...api.getItemProps({ item })}>
            <span {...api.getItemTextProps({ item })}>{item.label}</span>
            <span {...api.getItemIndicatorProps({ item })}>✓</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</main>
