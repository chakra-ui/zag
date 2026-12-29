import * as scrollPicker from "@zag-js/scroll-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/scroll-picker.css"

const collection = scrollPicker.collection({
  items: ["React", "Vue", "Svelte", "Solid", "Preact", "Lit"],
})

export default function Page() {
  const [value, setValue] = createSignal<string | null>("Vue")

  const id = createUniqueId()
  const service = useMachine(scrollPicker.machine, () => ({
    id,
    collection,
    value: value(),
    // The owner refuses Svelte
    onValueChange: (details) => {
      if (details.value !== "Svelte") setValue(details.value)
    },
  }))

  const api = createMemo(() => scrollPicker.connect(service, normalizeProps))

  return (
    <main class="scroll-picker">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Framework</label>
        <div {...api().getControlProps()}>
          <div {...api().getViewportProps()}>
            <For each={collection.items}>
              {(item) => (
                <div {...api().getItemProps({ item })}>
                  <span>{item}</span>
                </div>
              )}
            </For>
          </div>
          <div {...api().getIndicatorProps()} />
        </div>
        <input {...api().getHiddenInputProps()} />
      </div>
      <output>value: {value()} (Svelte is refused)</output>
    </main>
  )
}
