<script lang="ts">
  import * as select from "@zag-js/select"
  import { normalizeProps, portal, useMachine } from "@zag-js/svelte"

  const items = [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana" },
    { label: "Cherry", value: "cherry" },
    { label: "Grape", value: "grape" },
  ]

  // Banana is sold out from the start, Grape sells out while it's highlighted
  let soldOut = $state.raw(["banana"])

  const id = $props.id()
  const service = useMachine(select.machine, () => ({
    id,
    collection: select.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") soldOut = ["banana", "grape"]
    },
  }))

  const api = $derived(select.connect(service, normalizeProps))
</script>

<main class="select">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Fruits</label>
    <div {...api.getControlProps()}>
      <button {...api.getTriggerProps()}>
        <span>{api.valueAsString || "Select fruits"}</span>
        <span {...api.getIndicatorProps()}>▼</span>
      </button>
    </div>
    <div use:portal {...api.getPositionerProps()}>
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
