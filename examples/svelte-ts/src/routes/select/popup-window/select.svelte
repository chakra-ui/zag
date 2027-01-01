<script lang="ts">
  import * as select from "@zag-js/select"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/select.css"

  interface Props {
    popup: Document
  }

  const { popup }: Props = $props()

  const collection = select.collection({ items: ["Apple", "Banana", "Cherry"] })
  const id = $props.id()
  const service = useMachine(select.machine, { id, collection, getRootNode: () => popup })
  const api = $derived(select.connect(service, normalizeProps))
</script>

<main>
  <!-- svelte-ignore a11y_label_has_associated_control -->
  <label {...api.getLabelProps()}>Fruit</label>
  <button {...api.getTriggerProps()}>{api.valueAsString || "Pick a fruit"}</button>
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      <ul {...api.getListProps()}>
        {#each collection.items as item (item)}
          <li {...api.getItemProps({ item })}>{item}</li>
        {/each}
      </ul>
    </div>
  </div>
</main>
