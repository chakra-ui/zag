import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/combobox.css"

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
  { label: "Grape", value: "grape" },
  { label: "Mango", value: "mango" },
]

export default function Page() {
  // Banana is sold out from the start, Grape sells out while it's highlighted
  const [soldOut, setSoldOut] = createSignal(["banana"])
  const [submitCount, setSubmitCount] = createSignal(0)

  const id = createUniqueId()
  const service = useMachine(combobox.machine, () => ({
    id,
    collection: combobox.collection({ items, isItemDisabled: (item) => soldOut().includes(item.value) }),
    multiple: true,
    defaultValue: ["banana", "cherry", "grape"],
    onHighlightChange({ highlightedValue }: { highlightedValue: string | null }) {
      if (highlightedValue === "grape") setSoldOut(["banana", "grape"])
    },
  }))

  const api = createMemo(() => combobox.connect(service, normalizeProps))

  return (
    <main class="combobox">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitCount((count) => count + 1)
        }}
      >
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Fruits</label>
          <div {...api().getControlProps()}>
            <input {...api().getInputProps()} />
            <button {...api().getTriggerProps()}>▼</button>
          </div>
        </div>
        <div {...api().getPositionerProps()}>
          <div {...api().getContentProps()}>
            <ul {...api().getListProps()}>
              <For each={items}>
                {(item) => (
                  <li {...api().getItemProps({ item })}>
                    <span {...api().getItemTextProps({ item })}>{item.label}</span>
                    <span {...api().getItemIndicatorProps({ item })}>✓</span>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
        <button type="submit">Submit</button>
      </form>
      <p>
        Submitted: <output data-testid="submit-count">{submitCount()}</output>
      </p>
    </main>
  )
}
