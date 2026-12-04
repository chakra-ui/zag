import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Show, createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/editable.css"

export default function Page() {
  const [text, setText] = createSignal("Hello World")
  const [editingValue, setEditingValue] = createSignal<string | null>(null)

  const id = createUniqueId()
  const service = useMachine(editable.machine, () => ({
    id,
    getValueText: () => text(),
    // Save and Cancel keep the edit open until pressed
    onInteractOutside(details) {
      if (details.target instanceof Element && details.target.closest(".editable-actions")) {
        details.preventDefault()
      }
    },
    onCommit: (details) => setText(details.text),
    editingValue: editingValue(),
    onEditingValueChange(details) {
      setEditingValue(details.editingValue)
    },
  }))

  const api = createMemo(() => editable.connect(service, normalizeProps))

  return (
    <>
      <main class="editable">
        <div>
          <div>
            <input data-testid="input" {...api().getInputProps()} />
            <span data-testid="preview" {...api().getPreviewProps()}>
              {text()}
            </span>
          </div>
          <div class="editable-actions">
            <Show when={!api().editing}>
              <button data-testid="edit-button" type="button" onClick={() => api().edit()}>
                Edit
              </button>
            </Show>
            <Show when={api().editing}>
              <button data-testid="save-button" type="button" onClick={() => api().commit()}>
                Save
              </button>
              <button data-testid="cancel-button" type="button" onClick={() => api().cancel()}>
                Cancel
              </button>
            </Show>
          </div>
        </div>
      </main>
    </>
  )
}
