<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as combobox from "@zag-js/combobox"
  import { createFilter } from "@zag-js/utils/search"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
  import "@styles/combobox.css"

  interface Item {
    label: string
    value: string
  }

  const toItem = (label: string): Item => ({ label, value: label.toLowerCase() })

  const initialItems = ["Bug", "Feature", "Enhancement", "Documentation"].map(toItem)

  const { contains } = createFilter({ sensitivity: "base" })

  let items = $state.raw(initialItems)
  let savedItems = $state.raw<Item[]>([])
  let query = $state("")

  const filtered = $derived(items.filter((item) => contains(item.label, query.trim())))

  const collection = $derived(
    combobox.collection({
      items: filtered,
      itemToValue: (item) => item.value,
      itemToString: (item) => item.label,
    }),
  )

  const id = $props.id()
  const service = useMachine(combobox.machine as combobox.Machine<Item>, (): combobox.Props<Item> => ({
    id,
    collection,
    autoHighlight: true,
    onOpenChange({ open, reason }) {
      // Show every item, unless it opened because the user typed
      if (open && reason !== "input-change") query = ""
    },
    onInputValueChange({ inputValue, reason }) {
      if (reason !== "input-change") return
      query = inputValue
    },
    // Saved on the server, but the list only has it after the next refresh
    onCreate({ inputValue }) {
      const item = toItem(inputValue)
      savedItems = [...savedItems, item]
      return item.value
    },
  }))

  const api = $derived(combobox.connect(service, normalizeProps))
  const create = $derived(api.getCreateItemState())
</script>

<main class="combobox">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Label</label>
    <div {...api.getControlProps()}>
      <input {...api.getInputProps()} placeholder="Search or create" />
      <button {...api.getTriggerProps()}>▼</button>
      <button {...api.getClearTriggerProps()}>
        <XIcon />
      </button>
    </div>
  </div>
  <button onclick={() => (items = [...initialItems, ...savedItems])}>Refresh items</button>
  <pre data-testid="value">value: {JSON.stringify(api.value)}</pre>
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      <div {...api.getListProps()}>
        {#each filtered as item (item.value)}
          <div {...api.getItemProps({ item })}>
            <span {...api.getItemTextProps({ item })}>{item.label}</span>
            <span {...api.getItemIndicatorProps({ item })}>✓</span>
          </div>
        {/each}
        <div {...api.getCreateItemProps()}>Create "{create.inputValue}"</div>
      </div>
    </div>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
