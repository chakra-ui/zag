import * as pinInput from "@zag-js/pin-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { pinInputControls } from "@zag-js/shared"
import { serializeForm } from "@zag-js/dom-query/form"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/pin-input.css"

export default function Page() {
  const controls = useControls(pinInputControls)

  const service = useMachine(pinInput.machine, {
    name: "test",
    id: useId(),
    count: 3,
    autoSubmit: true,
    normalizeValue: (value) => value.toUpperCase(),
    onValueInvalid(details) {
      console.log("invalid:", details.value, "via", details.reason)
    },
    ...controls.context,
  })

  const api = pinInput.connect(service, normalizeProps)

  return (
    <>
      <main className="pin-input">
        <form
          className="vstack gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const formData = serializeForm(e.currentTarget)
            console.log(formData)
          }}
        >
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Enter code:</label>
            <div {...api.getControlProps()}>
              {api.items.map((index) => (
                <input key={index} data-testid={`input-${index + 1}`} {...api.getInputProps({ index })} />
              ))}
            </div>
            <input {...api.getHiddenInputProps()} />
          </div>
          <div className="hstack">
            <button data-testid="clear-button" onClick={api.clearValue}>
              Clear
            </button>
            <button onClick={api.focus}>Focus</button>
          </div>
        </form>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} context={["value", "focusedIndex"]} />
      </Toolbar>
    </>
  )
}
