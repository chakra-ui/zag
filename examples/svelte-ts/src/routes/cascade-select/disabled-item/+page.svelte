<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as cascadeSelect from "@zag-js/cascade-select"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/cascade-select.css"

  const rootNode = {
    label: "World",
    value: "world",
    children: [
      {
        label: "Africa",
        value: "africa",
        children: [
          { label: "Kenya", value: "kenya" },
          { label: "Ghana", value: "ghana" },
        ],
      },
      { label: "Asia", value: "asia", children: [{ label: "Japan", value: "japan" }] },
    ],
  }

  // Ghana is unavailable from the start, Kenya becomes unavailable while it's highlighted
  let unavailable = $state.raw(["ghana"])

  const collection = $derived.by(() => {
    const values = unavailable
    return cascadeSelect.collection({ rootNode, isNodeDisabled: (node) => values.includes(node.value) })
  })

  const id = $props.id()
  const service = useMachine(cascadeSelect.machine, () => ({
    id,
    collection,
    defaultValue: [["africa", "ghana"]],
    onHighlightChange({ highlightedValue }: { highlightedValue: string[] }) {
      if (highlightedValue.includes("kenya")) unavailable = ["ghana", "kenya"]
    },
  }))

  const api = $derived(cascadeSelect.connect(service, normalizeProps))

  const lists = $derived.by(() => {
    const root = { indexPath: [] as number[], value: [] as string[], item: collection.rootNode }
    const { highlightedChild, highlightedIndex } = api.getItemState(root)
    if (!highlightedChild) return [root]
    return [root, { indexPath: [highlightedIndex], value: [highlightedChild.value], item: highlightedChild }]
  })
</script>

<main class="cascade-select">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Location</label>
    <div {...api.getControlProps()}>
      <button {...api.getTriggerProps()}>
        <span {...api.getValueTextProps()}>{api.valueAsString || "Select a location"}</span>
        <span {...api.getIndicatorProps()}>▼</span>
      </button>
    </div>
    <Portal>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          {#each lists as list (list.indexPath.length)}
            <ul {...api.getListProps(list)}>
              {#each collection.getNodeChildren(list.item) as item, index (item.value)}
                {@const itemProps = { indexPath: [...list.indexPath, index], value: [...list.value, item.value], item }}
                <li {...api.getItemProps(itemProps)}>
                  <span {...api.getItemTextProps(itemProps)}>{item.label}</span>
                  <span {...api.getItemIndicatorProps(itemProps)}>✓</span>
                </li>
              {/each}
            </ul>
          {/each}
        </div>
      </div>
    </Portal>
  </div>
</main>
