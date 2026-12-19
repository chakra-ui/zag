<script lang="ts">
  import * as combobox from "@zag-js/combobox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  interface Item {
    label: string
    value: string
  }

  const items: Item[] = [
    { label: "React", value: "react" },
    { label: "Vue", value: "vue" },
    { label: "Solid", value: "solid" },
  ]

  // Controller ignores selection changes: value is always ["react"]
  const value = ["react"]

  const collection = combobox.collection({
    items,
    itemToValue: (item) => item.value,
    itemToString: (item) => item.label,
  })

  const id = $props.id()
  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id,
    collection,
    value,
    multiple: true,
    openOnClick: true,
  })

  const api = $derived(combobox.connect(service, normalizeProps))
</script>

<main class="combobox" style="padding: 2rem">
  <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px">
    <div style="font-size: 0.875rem">
      <strong>Value (controlled, fixed):</strong>
      {value.join(", ")}
    </div>
    <div data-testid="selected-items" style="font-size: 0.875rem">
      <strong>Selected items (from api):</strong>
      {api.selectedItems.map((item) => (typeof item === "string" ? item : item.label)).join(", ")}
    </div>
    <div style="font-size: 0.75rem; color: #666">
      Expected: both should show &quot;React&quot;. Bug: selectedItems may show &quot;React, Vue&quot; after selecting
      Vue.
    </div>

    <div>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Select framework</label>
      <div {...api.getControlProps()} style="display: flex; margin-top: 4px">
        <input
          data-testid="input"
          {...api.getInputProps()}
          style="flex: 1; padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px"
        />
        <button data-testid="trigger" {...api.getTriggerProps()} style="padding: 8px"> ▼ </button>
      </div>
    </div>

    <div {...api.getPositionerProps()}>
      <ul
        data-testid="combobox-content"
        {...api.getContentProps()}
        style="list-style: none; margin: 0; padding: 4px; border: 1px solid #ccc; border-radius: 4px; margin-top: 4px; max-height: 200px; overflow: auto"
      >
        {#each items as item (item.value)}
          <li data-testid={item.value} {...api.getItemProps({ item })} style="padding: 8px 12px">
            {item.label}
          </li>
        {/each}
      </ul>
    </div>
  </div>
</main>
