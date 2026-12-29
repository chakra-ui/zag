import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/select.css"

const collection = select.collection({
  items: [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { value: "enterprise", label: "Enterprise" },
  ],
})

export default function Page() {
  const [value, setValue] = createSignal(["free"])

  const id = createUniqueId()
  const service = useMachine(select.machine, () => ({
    id,
    name: "plan",
    collection,
    value: value(),
    // Enterprise needs a sales call: the owner refuses it
    onValueChange: (details) => {
      if (details.value[0] !== "enterprise") setValue(details.value)
    },
  }))

  const api = createMemo(() => select.connect(service, normalizeProps))

  return (
    <main class="select">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Plan (Enterprise is refused)</label>
        <div {...api().getControlProps()}>
          <button {...api().getTriggerProps()}>
            <span>{api().valueAsString || "Select plan"}</span>
          </button>
        </div>
        <select {...api().getHiddenSelectProps()}>
          <For each={collection.items}>{(item) => <option value={item.value}>{item.label}</option>}</For>
        </select>
      </div>
      <div {...api().getPositionerProps()}>
        <div {...api().getContentProps()}>
          <ul {...api().getListProps()}>
            <For each={collection.items}>
              {(item) => (
                <li {...api().getItemProps({ item })}>
                  <span {...api().getItemTextProps({ item })}>{item.label}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <output>value: {value().join(", ")}</output>
    </main>
  )
}
