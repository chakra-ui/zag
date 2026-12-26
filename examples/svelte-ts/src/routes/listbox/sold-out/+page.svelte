<script lang="ts">
  import * as listbox from "@zag-js/listbox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/listbox.css"

  const items = [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana" },
    { label: "Cherry", value: "cherry" },
    { label: "Grape", value: "grape" },
    { label: "Mango", value: "mango" },
  ]

  // Banana is sold out from the start, Grape sells out while it's highlighted
  let soldOut = $state.raw(["banana"])

  const id = $props.id()
  const service = useMachine(listbox.machine, () => ({
    id,
    collection: listbox.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    selectionMode: "multiple" as const,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") soldOut = ["banana", "grape"]
    },
  }))

  const api = $derived(listbox.connect(service, normalizeProps))
</script>

<main class="listbox">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Fruits</label>
    <div {...api.getContentProps()}>
      <ul {...api.getListProps()}>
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
