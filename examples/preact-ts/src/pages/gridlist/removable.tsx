import * as gridlist from "@zag-js/gridlist"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { gridListData } from "@zag-js/shared"
import { useId, useMemo, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/gridlist.css"

type Mailbox = (typeof gridListData)[number]

export default function Page() {
  const [mailboxes, setMailboxes] = useState(gridListData)
  const [query, setQuery] = useState("")

  const collection = useMemo(
    () =>
      gridlist.collection<Mailbox>({
        items: mailboxes.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())),
        itemToValue: (item) => item.id,
        itemToString: (item) => item.name,
        isItemDisabled: (item) => item.id === "DRAFTS",
      }),
    [mailboxes, query],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Mailbox>, {
    id: useId(),
    collection,
  })

  const api = gridlist.connect(service, normalizeProps)

  return (
    <>
      <main>
        <div className="gridlist">
          <input
            aria-label="Filter mailboxes"
            placeholder="Filter mailboxes"
            value={query}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Mailboxes</label>
            <div {...api.getContentProps()}>
              {collection.items.map((item) => (
                <div key={item.id} {...api.getItemProps({ item })}>
                  <div {...api.getCellProps()}>
                    <div className="gridlist-item-body">
                      <span {...api.getItemTextProps({ item })} className="gridlist-item-title">
                        {item.name}
                      </span>
                    </div>
                    <div className="gridlist-actions">
                      <button
                        type="button"
                        onClick={() => setMailboxes((prev) => prev.filter((mailbox) => mailbox.id !== item.id))}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div {...api.getEmptyProps()}>No mailboxes</div>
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
