// Not a benchmark screen: how the bridge reads names, sections and lists, and what a step's arguments may be.
// Checked by checks/reading.mjs. Open it with ?screen=react-zag-reading&agent.
import * as accordion from "@zag-js/accordion"
import * as menu from "@zag-js/menu"
import * as radioGroup from "@zag-js/radio-group"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as splitter from "@zag-js/splitter"
import * as zagSwitch from "@zag-js/switch"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

type Log = { deleted: string[]; published: number; pasted: number; regionOpened: number }
const log: Log = { deleted: [], published: 0, pasted: 0, regionOpened: 0 }
;(window as unknown as { __log: Log }).__log = log

function Choices(props: { label: string; items: { value: string; label: string }[] }) {
  const api = radioGroup.connect(useMachine(radioGroup.machine, { id: React.useId() }), normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <span {...api.getLabelProps()}>{props.label}</span>
      {props.items.map((item) => (
        <label key={item.value} {...api.getItemProps({ value: item.value })}>
          <span {...api.getItemTextProps({ value: item.value })}>{item.label}</span>
          <span {...api.getItemControlProps({ value: item.value })} />
          <input {...api.getItemHiddenInputProps({ value: item.value })} />
        </label>
      ))}
    </div>
  )
}

function Select(props: {
  label: string
  items: { value: string; label: string; disabled?: boolean }[]
  open?: boolean
  onOpenChange?: () => void
}) {
  const collection = React.useMemo(() => select.collection({ items: props.items }), [props.items])
  const service = useMachine(select.machine, {
    id: React.useId(),
    collection,
    ...(props.open === undefined ? {} : { open: props.open, onOpenChange: props.onOpenChange }),
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()} className="field">
      <label {...api.getLabelProps()}>{props.label}</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()} className="trigger">
          {api.valueAsString || "Choose"}
        </button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()} className="popup">
            {collection.items.map((item) => (
              <li key={item.value} {...api.getItemProps({ item })} className="item">
                <span {...api.getItemTextProps({ item })}>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Portal>
    </div>
  )
}

function DarkMode() {
  const api = zagSwitch.connect(useMachine(zagSwitch.machine, { id: React.useId() }), normalizeProps)
  // Its root has no box of its own, like a custom element's host: its children show.
  return (
    <label {...api.getRootProps()} style={{ display: "contents" }}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>Dark mode</span>
    </label>
  )
}

function CanvasMenu() {
  const api = menu.connect(
    useMachine(menu.machine, { id: React.useId(), onSelect: () => log.pasted++ }),
    normalizeProps,
  )
  return (
    <>
      <div {...api.getContextTriggerProps()} className="row">
        Right-click the canvas
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()} aria-label="Canvas actions" className="popup">
            <li {...api.getItemProps({ value: "paste" })} className="item">
              Paste
            </li>
          </ul>
        </div>
      </Portal>
    </>
  )
}

function Panels() {
  const api = accordion.connect(useMachine(accordion.machine, { id: React.useId(), collapsible: true }), normalizeProps)
  return (
    <div {...api.getRootProps()} aria-label="Panels">
      {[
        { value: "basics", label: "Basics" },
        { value: "advanced", label: "Advanced", disabled: true },
      ].map((item) => (
        <div key={item.value} {...api.getItemProps(item)}>
          <button {...api.getItemTriggerProps(item)}>{item.label}</button>
          <div {...api.getItemContentProps(item)}>Settings for {item.label}.</div>
        </div>
      ))}
    </div>
  )
}

// Its first handle is locked, so the user can't drag it, and an agent can't move it either.
function Panes() {
  const api = splitter.connect(
    useMachine(splitter.machine, { id: React.useId(), panels: [{ id: "left" }, { id: "middle" }, { id: "right" }] }),
    normalizeProps,
  )
  return (
    <div {...api.getRootProps()} aria-label="Panes" style={{ display: "flex", height: 40 }}>
      <div {...api.getPanelProps({ id: "left" })}>Left</div>
      <div {...api.getResizeTriggerProps({ id: "left:middle", disabled: true })} style={{ width: 4 }} />
      <div {...api.getPanelProps({ id: "middle" })}>Middle</div>
      <div {...api.getResizeTriggerProps({ id: "middle:right" })} style={{ width: 4 }} />
      <div {...api.getPanelProps({ id: "right" })}>Right</div>
    </div>
  )
}

const countries = Array.from({ length: 60 }, (_, index) => ({
  value: `country-${index + 1}`,
  label: `Country ${index + 1}`,
}))

function Screen() {
  const [busy, setBusy] = React.useState(false)
  const [ready, setReady] = React.useState(false)
  const codeId = React.useId()
  const nameId = React.useId()
  return (
    <main className="screen">
      <h1>Reading</h1>
      <div className="field">
        <label htmlFor={codeId}>Short code</label>
        <input id={codeId} maxLength={4} />
      </div>
      <div className="field">
        <label htmlFor={nameId}>
          Owner <span data-agent-secret>Ada Okafor</span>
        </label>
        <input id={nameId} />
      </div>
      <fieldset>
        <legend>Account</legend>
        <button type="button" className="button" onClick={() => log.deleted.push("account")}>
          Delete
        </button>
      </fieldset>
      <section aria-label="Workspace">
        <button type="button" className="button" onClick={() => log.deleted.push("workspace")}>
          Delete
        </button>
      </section>
      <DarkMode />
      <div data-agent-secret>
        <Choices
          label="Security question"
          items={[
            { value: "pet", label: "First pet" },
            { value: "school", label: "First school" },
          ]}
        />
      </div>
      {/* A list whose values are numbers, where "2" is one item's value and another's label. */}
      <Choices
        label="Columns"
        items={[
          { value: "1", label: "2" },
          { value: "2", label: "3" },
          { value: "3", label: "4" },
        ]}
      />
      <Select
        label="Size"
        items={[
          { value: "m", label: "M" },
          { value: "xl", label: "XL", disabled: true },
        ]}
      />
      {/* The app keeps it closed, so an agent's open is cancelled. */}
      <Select
        label="Region"
        items={[{ value: "eu", label: "Europe" }]}
        open={false}
        onOpenChange={() => log.regionOpened++}
      />
      <Select label="Country" items={countries} />
      <CanvasMenu />
      <Panels />
      <Panes />
      <button
        type="button"
        className="button"
        aria-busy={busy}
        onClick={() => {
          setBusy(true)
          setTimeout(() => {
            log.published++
            setBusy(false)
          }, 400)
        }}
      >
        Publish
      </button>
      {/* Empty and disabled until the status is checked, then named and enabled. */}
      <button type="button" className="button" onClick={() => setReady(true)}>
        Check status
      </button>
      <button type="button" className="button" disabled={!ready}>
        {ready ? "Download report" : null}
      </button>
      {/* An empty control behind an inert region: no name, value or action to list. */}
      <div inert>
        <button type="button" className="button" />
      </div>
    </main>
  )
}

function mount(root: HTMLElement) {
  // Synchronously, with its effects, so the page is ready once `mount` returns
  flushSync(() => createRoot(root).render(<Screen />))
}

export { mount }
