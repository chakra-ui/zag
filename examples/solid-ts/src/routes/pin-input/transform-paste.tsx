import * as pinInput from "@zag-js/pin-input"
import { pinInputControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { serializeForm } from "@zag-js/dom-query/form"
import { createMemo, createUniqueId, For } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/pin-input.css"

export default function Page() {
  const controls = useControls(pinInputControls)

  const service = useMachine(
    pinInput.machine,
    controls.mergeProps({
      id: createUniqueId(),
      name: "test",
      count: 3,
      autoSubmit: true,
      normalizeValue: (value: string) => value.toUpperCase(),
      onValueInvalid(details: pinInput.ValueInvalidDetails) {
        console.log("invalid:", details.value, "via", details.reason)
      },
    }),
  )

  const api = createMemo(() => pinInput.connect(service, normalizeProps))

  return (
    <>
      <main class="pin-input">
        <form
          class="vstack gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const formData = serializeForm(e.currentTarget)
            console.log(formData)
          }}
        >
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Enter code:</label>
            <div {...api().getControlProps()}>
              <For each={api().items}>
                {(index) => <input data-testid={`input-${index + 1}`} {...api().getInputProps({ index })} />}
              </For>
            </div>
            <input {...api().getHiddenInputProps()} />
          </div>
          <div class="hstack">
            <button data-testid="clear-button" onClick={api().clearValue}>
              Clear
            </button>
            <button onClick={api().focus}>Focus</button>
          </div>
        </form>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} context={["value", "focusedIndex"]} />
      </Toolbar>
    </>
  )
}
