import * as radio from "@zag-js/radio-group"
import { radioControls, radioData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { serializeForm } from "@zag-js/dom-query/form"
import { createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/radio-group.css"

export default function Page() {
  const controls = useControls(radioControls)

  const service = useMachine(
    radio.machine,
    controls.mergeProps<radio.Props>({
      name: "fruits",
      id: createUniqueId(),
    }),
  )

  const api = createMemo(() => radio.connect(service, normalizeProps))

  return (
    <>
      <main class="radio">
        <form
          onChange={(e) => {
            const result = serializeForm(e.currentTarget)
            console.log(result)
          }}
        >
          <fieldset class="vstack gap-5" disabled={false}>
            <div {...api().getRootProps()}>
              <h3 {...api().getLabelProps()}>Fruits</h3>
              <div {...api().getIndicatorProps()} />
              {radioData.map((opt) => (
                <label data-testid={`radio-${opt.id}`} {...api().getItemProps({ value: opt.id })}>
                  <div data-testid={`control-${opt.id}`} {...api().getItemControlProps({ value: opt.id })} />
                  <span data-testid={`label-${opt.id}`} {...api().getItemTextProps({ value: opt.id })}>
                    {opt.label}
                  </span>
                  <input data-testid={`input-${opt.id}`} {...api().getItemHiddenInputProps({ value: opt.id })} />
                </label>
              ))}
            </div>

            {/*  */}
            <div class="hstack">
              <button type="reset">Reset</button>
              <button type="button" onClick={() => api().clearValue()}>
                Clear
              </button>
              <button type="button" onClick={() => api().setValue("mango")}>
                Set to Mangoes
              </button>
              <button type="button" onClick={() => api().focus()}>
                Focus
              </button>
            </div>
          </fieldset>
        </form>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
