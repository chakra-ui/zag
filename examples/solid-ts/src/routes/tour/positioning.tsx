import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tour from "@zag-js/tour"
import { X } from "lucide-solid"
import { For, Show, createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/tour.css"

const nav: tour.StepAction[] = [
  { label: "Previous", action: "previous" },
  { label: "Next", action: "next" },
]

const steps: tour.StepDetails[] = [
  {
    id: "default",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#default-target"),
    title: "Default",
    description: "No positioning: 10px from the target.",
    actions: [{ label: "Next", action: "next" }],
  },
  {
    id: "offset",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#offset-target"),
    title: "Offset",
    description: "positioning: { offset: { mainAxis: 40 } }",
    positioning: { offset: { mainAxis: 40 } },
    actions: nav,
  },
  {
    id: "boundary",
    type: "tooltip",
    target: () => document.querySelector<HTMLElement>("#boundary-target"),
    title: "Boundary",
    description: "positioning: { boundary: container, overflowPadding: 16 }",
    positioning: {
      boundary: () => document.querySelector<HTMLElement>("#boundary")!,
      overflowPadding: 16,
    },
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Done", action: "dismiss" },
    ],
  },
]

export default function Page() {
  const service = useMachine(tour.machine, {
    id: createUniqueId(),
    steps,
  })

  const api = createMemo(() => tour.connect(service, normalizeProps))

  return (
    <>
      <main class="tour">
        <div>
          <button onClick={() => api().start()}>Start Tour</button>
          <div class="positioning__container">
            <button id="default-target">Default</button>
            <button id="offset-target">Offset</button>
            <div id="boundary" class="tour__boundary">
              <button id="boundary-target">Boundary</button>
            </div>
          </div>
        </div>

        <Show when={api().step && api().open}>
          <Portal>
            <Show when={api().step?.backdrop}>
              <div {...api().getBackdropProps()} />
            </Show>
            <div {...api().getSpotlightProps()} />
            <div {...api().getPositionerProps()}>
              <div {...api().getContentProps()}>
                <Show when={api().step?.arrow}>
                  <div {...api().getArrowProps()}>
                    <div {...api().getArrowTipProps()} />
                  </div>
                </Show>

                <p {...api().getTitleProps()}>{api().step?.title}</p>
                <div {...api().getDescriptionProps()}>{api().step?.description}</div>
                <div {...api().getProgressTextProps()}>{api().getProgressText()}</div>

                <Show when={api().step?.actions}>
                  {(actions) => (
                    <div class="tour button__group">
                      <For each={actions()}>
                        {(action) => <button {...api().getActionTriggerProps({ action })}>{action.label}</button>}
                      </For>
                    </div>
                  )}
                </Show>

                <button {...api().getCloseTriggerProps()}>
                  <X />
                </button>
              </div>
            </div>
          </Portal>
        </Show>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} omit={["steps"]} />
      </Toolbar>
    </>
  )
}
