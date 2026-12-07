import { normalizeProps, useMachine } from "@zag-js/solid"
import * as steps from "@zag-js/steps"
import { createMemo, createSignal, createUniqueId, For, onSettled, Show } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/steps.css"

const STORAGE_KEY = "zag:steps-progress"

const items: steps.StepItem[] = [
  { value: "domain", title: "Connect domain", description: "Point your DNS to us" },
  { value: "branding", title: "Branding", description: "Logo and colors" },
  { value: "payouts", title: "Payouts", description: "Where we send money" },
  { value: "review", title: "Review", description: "Check and launch" },
]

// Moving forward means the step the user left is done
const isForward = (from: string | null, to: string | null) => {
  if (from == null) return false
  const position = (value: string | null) => items.findIndex((item) => item.value === value)
  return to === steps.COMPLETE || position(to) > position(from)
}

interface Progress {
  value: string | null
  completedValues: string[]
}

const load = (): Progress => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
    if (saved) return saved
  } catch {}
  return { value: items[0].value, completedValues: [] }
}

export default function Page() {
  const [progress, setProgress] = createSignal<Progress>({ value: null, completedValues: [] })

  onSettled(() => {
    setProgress(load())
  })

  const save = (patch: Partial<Progress>) => {
    setProgress((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }

  const id = createUniqueId()

  const service = useMachine(steps.machine, (): steps.Props => ({
    id,
    items: items.map((item) => ({ ...item, completed: progress().completedValues.includes(item.value) })),
    linear: true,
    orientation: "vertical",
    value: progress().value ?? undefined,
    onValueChange: ({ value, previousValue }) =>
      save({
        value,
        completedValues:
          isForward(previousValue, value) && previousValue
            ? [...new Set([...progress().completedValues, previousValue])]
            : progress().completedValues,
      }),
  }))

  const api = createMemo(() => steps.connect(service, normalizeProps))

  return (
    <>
      <main class="steps">
        <div {...api().getRootProps()}>
          <div {...api().getListProps()}>
            <For keyed={false} each={api().items}>
              {(item, index) => (
                <div {...api().getItemProps({ value: item().value })}>
                  <button {...api().getTriggerProps({ value: item().value })}>
                    <div {...api().getIndicatorProps({ value: item().value })}>
                      {api().getItemState({ value: item().value }).completed ? "✓" : index + 1}
                    </div>
                    <span>
                      {item().title}
                      <br />
                      <small>{item().description}</small>
                    </span>
                  </button>
                  <div {...api().getSeparatorProps({ value: item().value })} />
                </div>
              )}
            </For>
          </div>

          <div style={{ flex: 1 }}>
            <For keyed={false} each={items}>
              {(item) => (
                <div {...api().getContentProps({ value: item().value })}>
                  <h3>{item().title}</h3>
                  <p>{item().description}. Your progress is saved, so you can leave and pick up here later.</p>
                </div>
              )}
            </For>

            <div {...api().getCompletedContentProps()}>
              <h3>Your store is live</h3>
            </div>

            <p>
              {api().completedCount} of {api().count} done
            </p>
            <div class="steps-actions">
              <button {...api().getPreviousTriggerProps()}>Back</button>
              <Show when={!api().complete}>
                <button {...api().getNextTriggerProps()}>{api().isLastStep ? "Launch" : "Next"}</button>
              </Show>
              <button
                onClick={() => {
                  save({ completedValues: [] })
                  api().resetStep()
                }}
              >
                Reset progress
              </button>
            </div>
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
