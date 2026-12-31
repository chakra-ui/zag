import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { XIcon } from "lucide-preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/combobox.css"

interface Item {
  label: string
  value: string
}

const toItem = (label: string): Item => ({ label, value: label.toLowerCase() })

const initialItems = ["Bug", "Feature", "Enhancement", "Documentation"].map(toItem)

const { contains } = createFilter({ sensitivity: "base" })

export default function Page() {
  const [items, setItems] = useState(initialItems)
  const [savedItems, setSavedItems] = useState<Item[]>([])
  const [query, setQuery] = useState("")

  const filtered = items.filter((item) => contains(item.label, query.trim()))

  const collection = combobox.collection({
    items: filtered,
    itemToValue: (item) => item.value,
    itemToString: (item) => item.label,
  })

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
    autoHighlight: true,
    onOpenChange({ open, reason }) {
      // Show every item, unless it opened because the user typed
      if (open && reason !== "input-change") setQuery("")
    },
    onInputValueChange({ inputValue, reason }) {
      if (reason !== "input-change") return
      setQuery(inputValue)
    },
    // Saved on the server, but the list only has it after the next refresh
    onCreate({ inputValue }) {
      const item = toItem(inputValue)
      setSavedItems((prev) => [...prev, item])
      return item.value
    },
  })

  const api = combobox.connect(service, normalizeProps)
  const create = api.getCreateItemState()

  return (
    <>
      <main className="combobox">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Label</label>
          <div {...api.getControlProps()}>
            <input {...api.getInputProps()} placeholder="Search or create" />
            <button {...api.getTriggerProps()}>▼</button>
            <button {...api.getClearTriggerProps()}>
              <XIcon />
            </button>
          </div>
        </div>
        <button onClick={() => setItems([...initialItems, ...savedItems])}>Refresh items</button>
        <pre data-testid="value">value: {JSON.stringify(api.value)}</pre>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div {...api.getListProps()}>
              {filtered.map((item) => (
                <div key={item.value} {...api.getItemProps({ item })}>
                  <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  <span {...api.getItemIndicatorProps({ item })}>✓</span>
                </div>
              ))}
              <div {...api.getCreateItemProps()}>Create "{create.inputValue}"</div>
            </div>
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
