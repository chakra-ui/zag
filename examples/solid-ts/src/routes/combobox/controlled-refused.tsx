import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/combobox.css"

const collection = combobox.collection({
  items: [
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "vue", label: "Vue" },
  ],
})

export default function Page() {
  const [value, setValue] = createSignal(["react"])

  const id = createUniqueId()
  const service = useMachine(combobox.machine, () => ({
    id,
    collection,
    value: value(),
    // The owner refuses Vue, and clearing
    onValueChange: (details) => {
      if (details.value.length > 0 && details.value[0] !== "vue") setValue(details.value)
    },
  }))

  const api = createMemo(() => combobox.connect(service, normalizeProps))

  return (
    <main class="combobox">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Framework (Vue is refused)</label>
        <div {...api().getControlProps()}>
          <input {...api().getInputProps()} />
          <button {...api().getTriggerProps()}>▼</button>
          <button {...api().getClearTriggerProps()}>✕</button>
        </div>
      </div>
      <div {...api().getPositionerProps()}>
        <div {...api().getContentProps()}>
          <div {...api().getListProps()}>
            <For each={collection.items}>
              {(item) => (
                <div {...api().getItemProps({ item })}>
                  <span>{item.label}</span>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
      <output>value: {value().join(", ")}</output>
    </main>
  )
}
