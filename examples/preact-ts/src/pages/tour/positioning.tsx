import { Portal, normalizeProps, useMachine } from "@zag-js/preact"
import * as tour from "@zag-js/tour"
import { X } from "lucide-preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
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
    id: useId(),
    steps,
  })

  const api = tour.connect(service, normalizeProps)

  return (
    <>
      <main className="tour">
        <div>
          <button onClick={() => api.start()}>Start Tour</button>
          <div className="positioning__container">
            <button id="default-target">Default</button>
            <button id="offset-target">Offset</button>
            <div id="boundary" className="tour__boundary">
              <button id="boundary-target">Boundary</button>
            </div>
          </div>
        </div>

        {api.step && api.open && (
          <Portal>
            {api.step.backdrop && <div {...api.getBackdropProps()} />}
            <div {...api.getSpotlightProps()} />
            <div {...api.getPositionerProps()}>
              <div {...api.getContentProps()}>
                {api.step.arrow && (
                  <div {...api.getArrowProps()}>
                    <div {...api.getArrowTipProps()} />
                  </div>
                )}

                <p {...api.getTitleProps()}>{api.step.title}</p>
                <div {...api.getDescriptionProps()}>{api.step.description}</div>
                <div {...api.getProgressTextProps()}>{api.getProgressText()}</div>

                {api.step.actions && (
                  <div className="tour button__group">
                    {api.step.actions.map((action) => (
                      <button key={action.label} {...api.getActionTriggerProps({ action })}>
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}

                <button {...api.getCloseTriggerProps()}>
                  <X />
                </button>
              </div>
            </div>
          </Portal>
        )}
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} omit={["steps"]} />
      </Toolbar>
    </>
  )
}
