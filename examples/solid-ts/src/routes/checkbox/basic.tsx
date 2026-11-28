import * as checkbox from "@zag-js/checkbox"
import { checkboxControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { serializeForm } from "@zag-js/dom-query/form"
import { CheckIcon } from "lucide-solid"
import { createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/checkbox.css"

export default function Page() {
  const controls = useControls(checkboxControls)

  const service = useMachine(
    checkbox.machine,
    controls.mergeProps({
      id: createUniqueId(),
      name: "checkbox",
    }),
  )

  const api = createMemo(() => checkbox.connect(service, normalizeProps))

  return (
    <>
      <main class="checkbox">
        <form
          class="vstack gap-4"
          onChange={(e) => {
            const result = serializeForm(e.currentTarget)
            console.log(result)
          }}
        >
          <label {...api().getRootProps()}>
            <div {...api().getControlProps()}>
              <span {...api().getIndicatorProps()}>
                <CheckIcon />
              </span>
            </div>
            <span {...api().getLabelProps()}>Accept terms and conditions</span>
            <input {...api().getHiddenInputProps()} data-testid="hidden-input" />
          </label>

          <div class="hstack">
            <button type="button" disabled={api().checked} onClick={() => api().setChecked(true)}>
              Check
            </button>
            <button type="button" disabled={!api().checked} onClick={() => api().setChecked(false)}>
              Uncheck
            </button>
            <button type="reset">Reset Form</button>
          </div>
        </form>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
