<script lang="ts">
  import * as gridlist from "@zag-js/gridlist"
  import { gridListData } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import "@styles/gridlist.css"

  type Mailbox = (typeof gridListData)[number]

  let mailboxes = $state.raw(gridListData)
  let query = $state("")

  const collection = $derived(
    gridlist.collection<Mailbox>({
      items: mailboxes.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())),
      itemToValue: (item) => item.id,
      itemToString: (item) => item.name,
      isItemDisabled: (item) => item.id === "DRAFTS",
    }),
  )

  const id = $props.id()
  const service = useMachine(gridlist.machine as gridlist.Machine<Mailbox>, () => ({
    id,
    collection,
  }))

  const api = $derived(gridlist.connect(service, normalizeProps))
</script>

<main>
  <div class="gridlist">
    <input aria-label="Filter mailboxes" placeholder="Filter mailboxes" bind:value={query} />
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Mailboxes</label>
      <div {...api.getContentProps()}>
        {#each collection.items as item (item.id)}
          <div {...api.getItemProps({ item })}>
            <div {...api.getCellProps()}>
              <div class="gridlist-item-body">
                <span {...api.getItemTextProps({ item })} class="gridlist-item-title">{item.name}</span>
              </div>
              <div class="gridlist-actions">
                <button
                  type="button"
                  onclick={() => (mailboxes = mailboxes.filter((mailbox) => mailbox.id !== item.id))}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        {/each}
        <div {...api.getEmptyProps()}>No mailboxes</div>
      </div>
    </div>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} context={["focusedValue", "value"]} />
</Toolbar>
