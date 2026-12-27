import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { EyeIcon, EyeOffIcon } from "lucide-solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"

export default function Page() {
  const [output, setOutput] = createSignal("")

  const service = useMachine(passwordInput.machine, { id: createUniqueId(), name: "password" })

  const api = createMemo(() => passwordInput.connect(service, normalizeProps))

  return (
    <>
      <main class="password-input">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setOutput([...new FormData(e.currentTarget).keys()].join(", "))
          }}
          onReset={() => setOutput("")}
        >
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
          </div>
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </form>
        <output>{output() && `Submitted: ${output()}`}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
