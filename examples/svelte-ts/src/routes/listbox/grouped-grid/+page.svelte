<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as listbox from "@zag-js/listbox"
  import { groupedData, listboxControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  type Item = (typeof groupedData)[number]

  const controls = useControls(listboxControls)

  const collection = listbox.gridCollection({
    items: groupedData,
    columnCount: 2,
    groupBy: (item) => item.type,
  })

  const id = $props.id()
  const service = useMachine(
    listbox.machine as listbox.Machine<Item>,
    controls.mergeProps<Partial<listbox.Props<Item>>>({
      collection,
      id,
    }),
  )

  const api = $derived(listbox.connect(service, normalizeProps))
</script>

<main class="listbox">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Label</label>
    <div {...api.getContentProps()}>
      {#each collection.group() as [type, items] (type)}
        <!-- `display: contents` keeps items on the content's grid -->
        <div {...api.getItemGroupProps({ id: type })} style="display: contents">
          <div {...api.getItemGroupLabelProps({ htmlFor: type })} style="grid-column: 1 / -1">
            {type}
          </div>
          {#each items as item (item.value)}
            <div {...api.getItemProps({ item })}>
              <span {...api.getItemTextProps({ item })}>{item.label}</span>
            </div>
          {/each}
        </div>
      {/each}
    </div>
  </div>
</main>

<Toolbar {controls} viz>
  <StateVisualizer state={service} context={["highlightedValue"]} />
</Toolbar>
