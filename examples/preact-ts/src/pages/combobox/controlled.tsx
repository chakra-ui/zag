import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { comboboxControls, comboboxData } from "@zag-js/shared"
import { XIcon } from "lucide-preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/combobox.css"

interface Item {
  code: string
  label: string
}

const { contains } = createFilter({ sensitivity: "base" })

export default function Page() {
  const controls = useControls(comboboxControls)

  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState(comboboxData)
  const [selectedItems, setSelectedItems] = useState<Item[]>([])

  const collection = combobox.collection({
    items: options,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
  })

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
    open,
    onOpenChange(details) {
      setOpen(details.open)
      // Typing opens the list already filtered
      if (details.reason !== "input-change") setOptions(comboboxData)
    },
    onInputValueChange({ inputValue }) {
      const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
      setOptions(filtered.length > 0 ? filtered : comboboxData)
    },
    onValueChange({ items }) {
      setSelectedItems(items as Item[])
    },
    ...controls.context,
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <>
      <main className="combobox">
        <div>
          <button onClick={() => api.setValue(["TG"])}>Set to Togo</button>
          <button data-testid="clear-value-button" onClick={() => api.clearValue()}>
            Clear Value
          </button>
          <button onClick={() => setOpen((o) => !o)}>Toggle (external)</button>
          <pre data-testid="on-value-change-items">
            selectedItems: {selectedItems.map((item) => item.label).join(", ") || "N/A"}
          </pre>
          <br />
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Select country</label>
            <div {...api.getControlProps()}>
              <input data-testid="input" {...api.getInputProps()} />
              <button data-testid="trigger" {...api.getTriggerProps()}>
                ▼
              </button>
              <button {...api.getClearTriggerProps()}>
                <XIcon />
              </button>
            </div>
          </div>
          <div {...api.getPositionerProps()}>
            <div data-testid="combobox-content" {...api.getContentProps()}>
              {options.length > 0 && (
                <div {...api.getListProps()}>
                  {options.map((item) => (
                    <div data-testid={item.code} key={item.code} {...api.getItemProps({ item })}>
                      <span {...api.getItemIndicatorProps({ item })}>✅</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
