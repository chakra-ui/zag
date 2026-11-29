import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

const collection = listbox.collection({
  items: [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana", disabled: true },
    { label: "Cherry", value: "cherry" },
    { label: "Plum", value: "plum", disabled: true },
  ],
})

export default function Page() {
  const service = useMachine(listbox.machine, {
    id: useId(),
    collection,
    defaultValue: ["plum"],
    selectionMode: "multiple",
  })
  const api = listbox.connect(service, normalizeProps)

  return (
    <main className="listbox">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Fruit</label>
        <ul {...api.getContentProps()}>
          {collection.items.map((item) => (
            <li key={item.value} {...api.getItemProps({ item })}>
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <button onClick={() => api.selectAll()}>Select all</button>
    </main>
  )
}
