import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { EyeIcon, EyeOffIcon, TriangleAlert } from "lucide-solid"
import { createMemo, createUniqueId, Show } from "solid-js"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/password-input.css"

export default function Page() {
  const service = useMachine(passwordInput.machine, {
    id: createUniqueId(),
  })

  const api = createMemo(() => passwordInput.connect(service, normalizeProps))

  return (
    <>
      <main class="password-input">
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Password</label>
          <div {...api().getControlProps()}>
            <input {...api().getInputProps()} />
            <button {...api().getVisibilityTriggerProps()}>
              <span {...api().getIndicatorProps()}>
                <Show when={api().visible} fallback={<EyeOffIcon />}>
                  <EyeIcon />
                </Show>
              </span>
            </button>
          </div>
          <Show when={api().capsLock}>
            <p class="caps-lock-warning">
              <TriangleAlert /> Caps Lock is on
            </p>
          </Show>
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
