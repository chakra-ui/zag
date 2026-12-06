import * as segmentedControl from "@zag-js/segmented-control"
import { segmentControls, radioData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/segmented-control.css"

export default function Page() {
  const controls = useControls(segmentControls)

  const service = useMachine(
    segmentedControl.machine,
    controls.mergeProps<segmentedControl.Props>({
      id: createUniqueId(),
      name: "fruit",
      orientation: "horizontal",
    }),
  )

  const api = createMemo(() => segmentedControl.connect(service, normalizeProps))

  return (
    <>
      <main class="segmented-control">
        <div {...api().getRootProps()}>
          <div {...api().getIndicatorProps()} />
          <For keyed={false} each={radioData}>
            {(opt) => (
              <button data-testid={`radio-${opt().id}`} {...api().getItemProps({ value: opt().id })}>
                <span data-testid={`label-${opt().id}`} {...api().getItemTextProps({ value: opt().id })}>
                  {opt().label}
                </span>
              </button>
            )}
          </For>
          <input {...api().getHiddenInputProps()} />
        </div>
        <button onClick={api().clearValue}>reset</button>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
