import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { EyeIcon, EyeOffIcon, TriangleAlertIcon } from "lucide-preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/password-input.css"

export default function Page() {
  const service = useMachine(passwordInput.machine, {
    id: useId(),
  })

  const api = passwordInput.connect(service, normalizeProps)

  return (
    <>
      <main className="password-input">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Password</label>
          <div {...api.getControlProps()}>
            <input {...api.getInputProps()} />
            <button {...api.getVisibilityTriggerProps()}>
              <span {...api.getIndicatorProps()}>{api.visible ? <EyeIcon /> : <EyeOffIcon />}</span>
            </button>
          </div>
          {api.capsLock && (
            <p className="caps-lock-warning">
              <TriangleAlertIcon /> Caps Lock is on
            </p>
          )}
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
