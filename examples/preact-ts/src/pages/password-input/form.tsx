import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { EyeIcon, EyeOffIcon } from "lucide-preact"
import { useId, useState } from "react"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"

export default function Page() {
  const [output, setOutput] = useState("")

  const service = useMachine(passwordInput.machine, {
    id: useId(),
    name: "password",
  })

  const api = passwordInput.connect(service, normalizeProps)

  return (
    <>
      <main className="password-input">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setOutput([...new FormData(e.currentTarget).keys()].join(", "))
          }}
          onReset={() => setOutput("")}
        >
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Password</label>
            <div {...api.getControlProps()}>
              <input {...api.getInputProps()} />
              <button {...api.getVisibilityTriggerProps()}>
                <span {...api.getIndicatorProps()}>{api.visible ? <EyeIcon /> : <EyeOffIcon />}</span>
              </button>
            </div>
          </div>
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </form>
        <output>{output && `Submitted: ${output}`}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
