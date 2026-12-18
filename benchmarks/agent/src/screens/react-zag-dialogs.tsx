// Not a benchmark screen: a dialog an agent opens from its trigger and fills, with a select whose list is portaled
// outside the modal, and an email the save refuses until it's valid. Checked by checks/dialogs.mjs. Open it with ?screen=react-zag-dialogs&agent.
import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

type Log = { saved: { name: string; email: string; role: string }[]; archived: number; deleted: number }
const log: Log = { saved: [], archived: 0, deleted: 0 }
;(window as unknown as { __log: Log }).__log = log

const roles = select.collection({
  items: [
    { value: "viewer", label: "Viewer" },
    { value: "editor", label: "Editor" },
  ],
})

// Its list is portaled to the body, outside the dialog's content
function RoleSelect() {
  const api = select.connect(useMachine(select.machine, { id: React.useId(), collection: roles }), normalizeProps)
  return (
    <div {...api.getRootProps()} className="field">
      <label {...api.getLabelProps()}>Role</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()} className="trigger">
          {api.valueAsString || "Choose"}
        </button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()} className="popup">
            {roles.items.map((item) => (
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

function ProfileDialog() {
  const api = dialog.connect(useMachine(dialog.machine, { id: React.useId() }), normalizeProps)
  const nameId = React.useId()
  const emailId = React.useId()
  const hintId = React.useId()
  const errorId = React.useId()
  const [emailError, setEmailError] = React.useState("")

  return (
    <>
      <button {...api.getTriggerProps()} className="button">
        Edit profile
      </button>
      {api.open && (
        <Portal>
          <div {...api.getBackdropProps()} className="backdrop" />
          <div {...api.getPositionerProps()}>
            <form
              {...api.getContentProps()}
              className="dialog"
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                const email = String(form.get("email"))
                if (!email.includes("@")) {
                  setEmailError("Enter a valid email")
                  return
                }

                setEmailError("")
                log.saved.push({
                  name: String(form.get("name")),
                  email,
                  role: event.currentTarget.querySelector(".trigger")?.textContent ?? "",
                })
                api.setOpen(false)
              }}
            >
              <h2 {...api.getTitleProps()}>Profile</h2>
              <div className="field">
                <label htmlFor={nameId}>Name</label>
                <input id={nameId} name="name" />
              </div>
              <div className="field">
                <label htmlFor={emailId}>Email</label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  aria-describedby={hintId}
                  aria-invalid={emailError ? true : undefined}
                  aria-errormessage={emailError ? errorId : undefined}
                />
                <p id={hintId}>Used to sign in</p>
                {emailError && <p id={errorId}>{emailError}</p>}
              </div>
              <RoleSelect />
              <div className="row">
                <button {...api.getCloseTriggerProps()} className="button">
                  Cancel
                </button>
                <button
                  type="button"
                  className="button"
                  data-agent-confirm="Deletes the account"
                  onClick={() => {
                    log.deleted++
                    api.setOpen(false)
                  }}
                >
                  Delete account
                </button>
                <button type="submit" className="button">
                  Save profile
                </button>
              </div>
            </form>
          </div>
        </Portal>
      )}
    </>
  )
}

function Screen() {
  return (
    <main className="screen">
      <h1>Dialogs</h1>
      <ProfileDialog />
      <button
        type="button"
        className="button"
        data-agent-confirm="Archives every project"
        onClick={() => log.archived++}
      >
        Archive all projects
      </button>
    </main>
  )
}

function mount(root: HTMLElement) {
  // Synchronously, with its effects, so the page is ready once `mount` returns
  flushSync(() => createRoot(root).render(<Screen />))
}

export { mount }
