import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { editableControls } from "@zag-js/shared"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/editable.css"

export default function Page() {
  const controls = useControls(editableControls)
  const [text, setText] = useState("Hello World")

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => text,
    // Save and Cancel keep the edit open until pressed
    onInteractOutside(details) {
      if (details.target instanceof Element && details.target.closest(".editable-actions")) {
        details.preventDefault()
      }
    },
    onCommit: (details) => setText(details.text),
    ...controls.context,
  })

  const api = editable.connect(service, normalizeProps)

  return (
    <>
      <main className="editable">
        <div>
          <div>
            <input data-testid="input" {...api.getInputProps()} aria-label="Display name" />
            <span data-testid="preview" {...api.getPreviewProps()}>
              {text}
            </span>
          </div>
          <div className="editable-actions">
            {!api.editing && (
              <button data-testid="edit-button" type="button" onClick={() => api.edit()}>
                Edit
              </button>
            )}
            {api.editing && (
              <>
                <button data-testid="save-button" type="button" onClick={() => api.commit()}>
                  Save
                </button>
                <button data-testid="cancel-button" type="button" onClick={() => api.cancel()}>
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </main>
      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
