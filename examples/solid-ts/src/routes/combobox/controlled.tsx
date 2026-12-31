import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { comboboxControls, comboboxData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { For, Show, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/combobox.css"

const { contains } = createFilter({ sensitivity: "base" })

export default function Page() {
  const controls = useControls(comboboxControls)

  const [options, setOptions] = createSignal(comboboxData)

  const collection = createMemo(() =>
    combobox.collection({
      items: options(),
      itemToValue: (item) => item.code,
      itemToString: (item) => item.label,
    }),
  )

  const [value, setValue] = createSignal<string[]>([])
  const [selectedItems, setSelectedItems] = createSignal<{ label: string }[]>([])
  const [open, setOpen] = createSignal(false)

  const id = createUniqueId()
  const service = useMachine(
    combobox.machine,
    controls.mergeProps<combobox.Props>(() => ({
      id,
      open: open(),
      value: value(),
      onValueChange({ value, items }) {
        setValue(value)
        setSelectedItems(items)
      },
      collection: collection(),
      onOpenChange(details) {
        setOpen(details.open)
        // Typing opens the list already filtered
        if (details.reason !== "input-change") setOptions(comboboxData)
      },
      onInputValueChange({ inputValue }) {
        const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
        setOptions(filtered.length > 0 ? filtered : comboboxData)
      },
    })),
  )

  const api = createMemo(() => combobox.connect(service, normalizeProps))

  return (
    <>
      <main class="combobox">
        <div>
          <button onClick={() => setValue(["TG"])}>Set to Togo</button>
          <button data-testid="clear-value-button" onClick={() => api().clearValue()}>
            Clear Value
          </button>
          <pre data-testid="on-value-change-items">
            selectedItems:{" "}
            {selectedItems()
              .map((item) => item.label)
              .join(", ") || "N/A"}
          </pre>
          <br />

          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Select country</label>
            <button onClick={() => setOpen((o) => !o)}>Toggle (external)</button>
            <div {...api().getControlProps()}>
              <input data-testid="input" {...api().getInputProps()} />
              <button data-testid="trigger" {...api().getTriggerProps()}>
                ▼
              </button>
              <button {...api().getClearTriggerProps()}>
                <XIcon />
              </button>
            </div>
          </div>

          <div {...api().getPositionerProps()}>
            <div data-testid="combobox-content" {...api().getContentProps()}>
              <Show when={options().length > 0}>
                <div {...api().getListProps()}>
                  <For keyed={false} each={options()}>
                    {(item) => (
                      <div class="combobox__option" {...api().getItemProps({ item: item() })}>
                        {item().label}
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </div>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
