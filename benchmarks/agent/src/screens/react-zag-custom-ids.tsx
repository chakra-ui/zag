// Not a benchmark screen: components with custom `ids`, for checking that `@zag-js/agent` finds parts through their
// data attributes, never by id. Open it with ?screen=react-zag-custom-ids&agent.
import * as colorPicker from "@zag-js/color-picker"
import * as radioGroup from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import * as tabs from "@zag-js/tabs"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

function Plan() {
  const service = useMachine(radioGroup.machine, {
    id: "plan",
    defaultValue: "free",
    ids: {
      root: "plan-root",
      label: "plan-label",
      item: (value) => `plan-option-${value}`,
      itemHiddenInput: (value) => `plan-input-${value}`,
    },
  })
  const api = radioGroup.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <span {...api.getLabelProps()}>Plan</span>
      {["Free", "Pro"].map((plan) => (
        <label key={plan} {...api.getItemProps({ value: plan.toLowerCase() })}>
          <span {...api.getItemTextProps({ value: plan.toLowerCase() })}>{plan}</span>
          <input {...api.getItemHiddenInputProps({ value: plan.toLowerCase() })} />
          <span {...api.getItemControlProps({ value: plan.toLowerCase() })} />
        </label>
      ))}
    </div>
  )
}

// Its hidden input is a visible text input, so only its part attribute keeps it from being listed as a field
function Brand() {
  const service = useMachine(colorPicker.machine, {
    id: "brand",
    defaultValue: colorPicker.parse("#ff0000"),
    ids: { root: "brand-root", hiddenInput: "brand-input", label: "brand-label", control: "brand-control" },
  })
  const api = colorPicker.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Brand color</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()}>Pick</button>
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

function Alerts() {
  const service = useMachine(zagSwitch.machine, {
    id: "alerts",
    ids: { root: "alerts-root", hiddenInput: "alerts-input", label: "alerts-label" },
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()} className="choice">
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()} className="switch">
        <span {...api.getThumbProps()} className="switch-thumb" />
      </span>
      <span {...api.getLabelProps()}>Alerts</span>
    </label>
  )
}

function Screen() {
  const service = useMachine(tabs.machine, {
    id: "sections",
    defaultValue: "general",
    ids: {
      list: "sections-list",
      trigger: (value) => `tab-${value}`,
      content: (value) => `panel-${value}`,
    },
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <main className="screen">
      <h1>Custom ids</h1>
      <div {...api.getRootProps()}>
        <div {...api.getListProps()} aria-label="Sections">
          <button {...api.getTriggerProps({ value: "general" })}>General</button>
          <button {...api.getTriggerProps({ value: "billing" })}>Billing</button>
        </div>
        <div {...api.getContentProps({ value: "general" })}>
          <Brand />
          <Alerts />
        </div>
        <div {...api.getContentProps({ value: "billing" })}>
          <Plan />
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
