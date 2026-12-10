// Not a benchmark screen: who decides an agent's step, and what it can't change. Checked by checks/permissions.mjs.
// Open it with ?screen=react-zag-permissions&agent.
import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as zagSwitch from "@zag-js/switch"
import * as tabs from "@zag-js/tabs"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

type Log = { plan: string; archived: number; renamed: number; beta: boolean }
const log: Log = { plan: "free", archived: 0, renamed: 0, beta: false }
;(window as unknown as { __log: Log }).__log = log

const plans = select.collection({
  items: [
    { label: "Free", value: "free" },
    { label: "Pro", value: "pro" },
    { label: "Enterprise", value: "enterprise" },
  ],
})

function Plan() {
  const service = useMachine(select.machine, {
    id: React.useId(),
    collection: plans,
    defaultValue: ["free"],
    onValueChange: (details) => (log.plan = details.value[0]),
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()} className="field">
      <label {...api.getLabelProps()}>Plan</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()} className="trigger">
          {api.valueAsString}
        </button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()} className="popup">
            {plans.items.map((item) => (
              <li
                key={item.value}
                {...api.getItemProps({ item })}
                className="item"
                data-agent-confirm={item.value === "enterprise" ? "Costs $500 a month" : undefined}
              >
                <span {...api.getItemTextProps({ item })}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Portal>
    </div>
  )
}

function ProjectActions() {
  const service = useMachine(menu.machine, {
    id: React.useId(),
    onSelect: (details) => (details.value === "archive" ? log.archived++ : log.renamed++),
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()} className="button" aria-label="Project actions">
        ⋯
      </button>
      {/* Its items mount only while it's open, so a mark on one is found only once the step opens it. */}
      {api.open && (
        <Portal>
          <div {...api.getPositionerProps()}>
            <ul {...api.getContentProps()} className="popup">
              <li {...api.getItemProps({ value: "rename" })} className="item">
                Rename
              </li>
              <li
                {...api.getItemProps({ value: "archive" })}
                className="item"
                data-agent-confirm="Archives the project"
              >
                Archive
              </li>
            </ul>
          </div>
        </Portal>
      )}
    </>
  )
}

function Beta() {
  const service = useMachine(zagSwitch.machine, {
    id: React.useId(),
    disabled: true,
    onCheckedChange: (details) => (log.beta = details.checked),
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>Beta features</span>
    </label>
  )
}

function Screen() {
  const tabsService = useMachine(tabs.machine, { id: React.useId(), defaultValue: "profile" })
  const tabsApi = tabs.connect(tabsService, normalizeProps)
  const projectId = React.useId()
  const holderId = React.useId()
  return (
    <main className="screen">
      <h1>Permissions</h1>
      <div {...tabsApi.getRootProps()}>
        <div {...tabsApi.getListProps()} aria-label="Pages" className="row">
          <button {...tabsApi.getTriggerProps({ value: "profile" })}>Profile</button>
          <button {...tabsApi.getTriggerProps({ value: "billing" })} data-agent-confirm="Shows the card on file">
            Billing
          </button>
        </div>
        <div {...tabsApi.getContentProps({ value: "profile" })} className="screen">
          <Plan />
          <ProjectActions />
          <Beta />
          <div className="field">
            <label htmlFor={projectId}>Project ID</label>
            <input id={projectId} readOnly defaultValue="prj_123" />
          </div>
          <div inert className="row">
            <button type="button" className="button">
              Behind
            </button>
          </div>
          <p data-agent-confim="Misspelled on purpose">A mark with a typo.</p>
        </div>
        <div {...tabsApi.getContentProps({ value: "billing" })} className="screen">
          <div className="field" data-agent-confirm="Changes the name on the card">
            <label htmlFor={holderId}>Card holder</label>
            <input id={holderId} defaultValue="Ada Okafor" />
          </div>
        </div>
      </div>
    </main>
  )
}

function mount(root: HTMLElement) {
  // Synchronously, with its effects, so the page is ready once `mount` returns
  flushSync(() => createRoot(root).render(<Screen />))
}

export { mount }
