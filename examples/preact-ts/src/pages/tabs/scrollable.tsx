import { normalizeProps, useMachine } from "@zag-js/preact"
import * as tabs from "@zag-js/tabs"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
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
    id: useId(),
    defaultValue: "Settings",
  })

  const api = tabs.connect(service, normalizeProps)

  return (
    <>
      <main className="tabs">
        <div {...api.getRootProps()}>
          <div {...api.getIndicatorProps()} />
          <div data-scrollable="" {...api.getListProps()}>
            {items.map((item) => (
              <button key={item} {...api.getTriggerProps({ value: item })}>
                {item}
              </button>
            ))}
          </div>
          {items.map((item) => (
            <div key={item} {...api.getContentProps({ value: item })}>
              <p>{item} panel</p>
            </div>
          ))}
        </div>

        <div className="tabs-actions">
          <button onClick={() => api.setValue("Overview")}>Select Overview</button>
          <button onClick={() => api.setValue("Settings")}>Select Settings</button>
        </div>
      </main>
      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
