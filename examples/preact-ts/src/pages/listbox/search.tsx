import { createFilter } from "@zag-js/utils/search"
import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { listboxControls, selectData } from "@zag-js/shared"
import { useId, useMemo, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/listbox.css"

interface Item {
  label: string
  value: string
}

const filter = createFilter({ sensitivity: "base" })

export default function Page() {
  const [search, setSearch] = useState("")

  const collection = useMemo(() => {
    const items = selectData.filter((item) => filter.startsWith(item.label, search))
    return listbox.collection({ items })
  }, [search])

  const controls = useControls(listboxControls)

  const service = useMachine(listbox.machine as listbox.Machine<Item>, {
    collection,
    id: useId(),
    ...controls.context,
    typeahead: false,
  })

  const api = listbox.connect(service, normalizeProps)

  return (
    <>
      <main className="listbox">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Country</label>
          <div {...api.getContentProps()}>
            <input
              {...api.getInputProps({ autoHighlight: true })}
              aria-label="Filter countries"
              placeholder="Filter…"
              onChange={(e) => setSearch(e.currentTarget.value)}
              value={search}
            />
            <div {...api.getEmptyProps()}>
              {collection.size === 0 && <div className="listbox-empty">{`No matches for "${search}"`}</div>}
            </div>
            <ul {...api.getListProps()}>
              {collection.items.map((item) => (
                <li key={item.value} {...api.getItemProps({ item })}>
                  <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  <span {...api.getItemIndicatorProps({ item })}>✓</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      <Toolbar controls={controls.ui} viz>
        <StateVisualizer state={service} context={["highlightedValue", "focused"]} />
      </Toolbar>
    </>
  )
}
