import * as gridlist from "@zag-js/gridlist"
import { gridListData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/gridlist.css"

type Mailbox = (typeof gridListData)[number]

export default function Page() {
  const [mailboxes, setMailboxes] = createSignal(gridListData)
  const [query, setQuery] = createSignal("")

  const collection = createMemo(() =>
    gridlist.collection<Mailbox>({
      items: mailboxes().filter((item) => item.name.toLowerCase().includes(query().toLowerCase())),
      itemToValue: (item) => item.id,
      itemToString: (item) => item.name,
      isItemDisabled: (item) => item.id === "DRAFTS",
    }),
  )

  const id = createUniqueId()
  const service = useMachine(gridlist.machine as gridlist.Machine<Mailbox>, () => ({
    id,
    collection: collection(),
  }))

  const api = createMemo(() => gridlist.connect(service, normalizeProps))

  return (
    <>
      <main>
        <div class="gridlist">
          <input
            aria-label="Filter mailboxes"
            placeholder="Filter mailboxes"
            value={query()}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Mailboxes</label>
            <div {...api().getContentProps()}>
              <For each={collection().items}>
                {(item) => (
                  <div {...api().getItemProps({ item })}>
                    <div {...api().getCellProps()}>
                      <div class="gridlist-item-body">
                        <span {...api().getItemTextProps({ item })} class="gridlist-item-title">
                          {item.name}
                        </span>
                      </div>
                      <div class="gridlist-actions">
                        <button
                          type="button"
                          onClick={() => setMailboxes((prev) => prev.filter((mailbox) => mailbox.id !== item.id))}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </For>
              <div {...api().getEmptyProps()}>No mailboxes</div>
            </div>
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} context={["focusedValue", "value"]} />
      </Toolbar>
    </>
  )
}
