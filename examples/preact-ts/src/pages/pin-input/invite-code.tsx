import * as pinInput from "@zag-js/pin-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { Fragment } from "preact"
import { useId, useState } from "preact/hooks"
import { serializeForm } from "@zag-js/dom-query/form"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/pin-input.css"

export default function Page() {
  const [rejected, setRejected] = useState(false)
  const [output, setOutput] = useState("")

  const service = useMachine(pinInput.machine, {
    id: useId(),
    name: "invite",
    count: 6,
    validationType: "alphanumeric",
    autoSubmit: true,
    normalizeValue: (value) => value.toUpperCase(),
    translations: { inputLabel: (index, length) => `Character ${index + 1} of ${length}` },
    onValueChange: () => setRejected(false),
    onValueInvalid: () => setRejected(true),
  })
  const api = pinInput.connect(service, normalizeProps)

  return (
    <>
      <main>
        <div className="pin-input-invite-code">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const values = serializeForm(event.currentTarget)
              setOutput(`invite=${values.invite ?? ""}`)
            }}
          >
            <div {...api.getRootProps()}>
              <label {...api.getLabelProps()}>Invite code</label>
              <div {...api.getControlProps()}>
                {api.items.map((index) => (
                  <Fragment key={index}>
                    {index === 3 && (
                      <span className="separator" aria-hidden="true">
                        –
                      </span>
                    )}
                    <input {...api.getInputProps({ index })} />
                  </Fragment>
                ))}
              </div>
              <input {...api.getHiddenInputProps()} />
            </div>
            {rejected && (
              <p className="error" role="alert">
                Use letters and numbers only
              </p>
            )}
            <button type="submit">Join team</button>
          </form>
          {output && <pre data-testid="form-output">{output}</pre>}
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} context={["value", "focusedIndex"]} />
      </Toolbar>
    </>
  )
}
