<script lang="ts">
  import * as combobox from "@zag-js/combobox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/combobox.css"

  const items = [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana" },
    { label: "Cherry", value: "cherry" },
    { label: "Grape", value: "grape" },
    { label: "Mango", value: "mango" },
  ]

  // Banana is sold out from the start, Grape sells out while it's highlighted
  let soldOut = $state.raw(["banana"])
  let submitCount = $state(0)

  const id = $props.id()
  const service = useMachine(combobox.machine, () => ({
    id,
    collection: combobox.collection({ items, isItemDisabled: (item) => soldOut.includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") soldOut = ["banana", "grape"]
    },
  }))

  const api = $derived(combobox.connect(service, normalizeProps))
</script>

<main class="combobox">
  <form
    onsubmit={(event) => {
      event.preventDefault()
      submitCount++
    }}
  >
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Fruits</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <button {...api.getTriggerProps()}>▼</button>
      </div>
    </div>
    <div {...api.getPositionerProps()}>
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
    <button type="submit">Submit</button>
  </form>
  <p>Submitted: <output data-testid="submit-count">{submitCount}</output></p>
</main>
