import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tabs from "@zag-js/tabs"
import { createMemo, createUniqueId, For } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/tabs.css"

const items = [
  "Overview",
  "Activity",
  "Members",
  "Projects",
  "Billing",
  "Usage",
  "Integrations",
  "Security",
  "Notifications",
  "Webhooks",
  "Audit log",
  "Settings",
]

export default function Page() {
  const service = useMachine(tabs.machine, {
    id: createUniqueId(),
    defaultValue: "Settings",
  })

  const api = createMemo(() => tabs.connect(service, normalizeProps))

  return (
    <>
      <main class="tabs">
        <div {...api().getRootProps()}>
          <div {...api().getIndicatorProps()} />
          <div data-scrollable="" {...api().getListProps()}>
            <For each={items}>{(item) => <button {...api().getTriggerProps({ value: item })}>{item}</button>}</For>
          </div>
          <For each={items}>
            {(item) => (
              <div {...api().getContentProps({ value: item })}>
                <p>{item} panel</p>
              </div>
            )}
          </For>
        </div>

        <div class="tabs-actions">
          <button onClick={() => api().setValue("Overview")}>Select Overview</button>
          <button onClick={() => api().setValue("Settings")}>Select Settings</button>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
