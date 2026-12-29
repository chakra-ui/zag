import * as tagsInput from "@zag-js/tags-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/tags-input.css"

export default function Page() {
  const [inputValue, setInputValue] = createSignal("")

  const id = createUniqueId()
  const service = useMachine(tagsInput.machine, () => ({
    id,
    defaultValue: ["React"],
    inputValue: inputValue(),
    // The owner refuses digits
    onInputValueChange: (details) => {
      if (!/\d/.test(details.inputValue)) setInputValue(details.inputValue)
    },
  }))

  const api = createMemo(() => tagsInput.connect(service, normalizeProps))

  return (
    <main class="tags-input">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Frameworks (no digits)</label>
        <div {...api().getControlProps()}>
          <For keyed={false} each={api().value}>
            {(value, index) => (
              <span {...api().getItemProps({ index, value: value() })}>
                <div {...api().getItemPreviewProps({ index, value: value() })}>
                  <span {...api().getItemTextProps({ index, value: value() })}>{value()}</span>
                  <button {...api().getItemRemoveTriggerProps({ index, value: value() })}>
                    <XIcon />
                  </button>
                </div>
                <input {...api().getItemInputProps({ index, value: value() })} />
              </span>
            )}
          </For>
          <input {...api().getInputProps()} />
        </div>
        <input {...api().getHiddenInputProps()} />
      </div>
      <output>text: {JSON.stringify(inputValue())}</output>
    </main>
  )
}
