import * as editable from "@zag-js/editable"
import * as menu from "@zag-js/menu"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useRef, useState } from "react"
import { LuEllipsis, LuPencil, LuPlus } from "react-icons/lu"
import styles from "../../styles/machines/editable.module.css"
import menuStyles from "../../styles/machines/menu.module.css"
import { Log, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Page title: the simplest case, one field
 * -----------------------------------------------------------------------------*/

export function EditablePageTitle() {
  const [title, setTitle] = useState("Q3 planning")
  const [last, setLast] = useState<string>()

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => title,
    onCommit(details) {
      setTitle(details.text.trim())
      setLast(`onCommit · ${details.reason}`)
    },
    onCancel(details) {
      setLast(`onCancel · ${details.reason}`)
    },
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <header className={styles.Page}>
        <div className={styles.Breadcrumb}>Docs / Planning</div>
        <div className={styles.Area} data-size="title">
          <input
            className={styles.Input}
            {...api.getInputProps()}
            aria-label="Page title"
            placeholder="Untitled"
          />
          <h2 className={styles.Heading}>
            <span
              {...api.getPreviewProps()}
              data-placeholder={title ? undefined : ""}
            >
              {title || "Untitled"}
            </span>
          </h2>
        </div>
        <div className={styles.Meta}>Edited 2 minutes ago</div>
      </header>
      <Log label="last" value={show(last)} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Task list: a new item starts in edit mode
 * -----------------------------------------------------------------------------*/

const initialTasks = [
  { id: "1", title: "Book the venue", done: true },
  { id: "2", title: "Send the invites", done: false },
  { id: "3", title: "Order snacks", done: false },
]

export function EditableTaskList() {
  const [tasks, setTasks] = useState(initialTasks)
  const nextId = useRef(initialTasks.length + 1)
  const lastEditing = useRef<string | null>(null)

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: (value) =>
      tasks.find((task) => task.id === value)?.title ?? "",
    onCommit({ value, text }) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === value ? { ...task, title: text.trim() } : task,
        ),
      )
    },
    onEditingValueChange({ editingValue }) {
      const ended = lastEditing.current
      lastEditing.current = editingValue
      if (!ended || ended === editingValue) return
      // a task left without a title goes away
      setTasks((prev) =>
        prev.filter((task) => task.id !== ended || task.title.trim() !== ""),
      )
    },
  })
  const api = editable.connect(service, normalizeProps)

  function addTask() {
    const id = String(nextId.current++)
    setTasks((prev) => [...prev, { id, title: "", done: false }])
    api.edit({ value: id })
  }

  function toggle(id: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    )
  }

  const done = tasks.filter((task) => task.done).length

  return (
    <Stack>
      <div className={styles.Card}>
        <ul className={styles.Tasks}>
          {tasks.map((task) => (
            <li key={task.id} data-done={task.done || undefined}>
              <input
                type="checkbox"
                className={styles.Check}
                checked={task.done}
                onChange={() => toggle(task.id)}
                aria-label={`Done: ${task.title || "New task"}`}
              />
              <div className={styles.Area}>
                {api.isEditing(task.id) ? (
                  <input
                    className={styles.Input}
                    {...api.getInputProps()}
                    aria-label="Task"
                    placeholder="What needs doing?"
                  />
                ) : (
                  <span {...api.getPreviewProps({ value: task.id })}>
                    {task.title}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className={styles.AddButton} onClick={addTask}>
          <LuPlus /> Add task
        </button>
      </div>
      <Log label="done" value={`${done} of ${tasks.length}`} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Recipe card: fields shown formatted, edited raw
 * -----------------------------------------------------------------------------*/

const recipeFields = [
  { value: "servings", label: "Servings", unit: "" },
  { value: "prep", label: "Prep time", unit: "min" },
  { value: "oven", label: "Oven", unit: "°C" },
  { value: "code", label: "Recipe ID", unit: "" },
]

export function EditableRecipe() {
  const [recipe, setRecipe] = useState<Record<string, string>>({
    servings: "8",
    prep: "45",
    oven: "180",
    code: "RCP-0042",
  })
  const [error, setError] = useState<string | null>(null)

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: (value) => recipe[value],
    canEdit: (value) => value !== "code",
    validate({ value, text }) {
      const valid = /^\d+$/.test(text.trim()) && Number(text) > 0
      const label = recipeFields.find((field) => field.value === value)?.label
      setError(valid ? null : `${label} must be a whole number.`)
      return valid
    },
    onEditingValueChange: () => setError(null),
    onCommit({ value, text }) {
      setRecipe((prev) => ({ ...prev, [value]: String(Number(text)) }))
    },
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <article className={styles.Recipe}>
        <header>
          <h3>Lemon tart</h3>
          <button
            type="button"
            className={styles.EditTrigger}
            onClick={() => api.edit({ value: "servings" })}
          >
            <LuPencil /> Edit
          </button>
        </header>
        <dl>
          {recipeFields.map((field) => (
            <div key={field.value}>
              <dt>{field.label}</dt>
              <dd className={styles.Area}>
                {api.isEditing(field.value) ? (
                  <>
                    <input
                      className={styles.Input}
                      {...api.getInputProps()}
                      inputMode="numeric"
                      aria-label={field.label}
                      aria-invalid={error != null || undefined}
                    />
                    {field.unit && (
                      <span className={styles.Unit}>{field.unit}</span>
                    )}
                  </>
                ) : (
                  <span {...api.getPreviewProps({ value: field.value })}>
                    {recipe[field.value]}
                    {field.unit && ` ${field.unit}`}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {error && (
          <p className={styles.Error} role="alert">
            {error}
          </p>
        )}
      </article>
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Fitting the text: a name inside a sentence
 * -----------------------------------------------------------------------------*/

const toChannel = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

export function EditableFitText() {
  const [channel, setChannel] = useState("design-reviews")

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => channel,
    validate: ({ text }) => toChannel(text) !== "",
    onCommit: ({ text }) => setChannel(toChannel(text)),
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <p className={styles.Sentence}>
        Post weekly updates to{" "}
        <span className={styles.Channel}>
          #
          <span className={styles.Area} data-fit="">
            <input
              className={styles.Input}
              {...api.getInputProps()}
              aria-label="Channel"
            />
            <span {...api.getPreviewProps()}>{channel}</span>
          </span>
        </span>{" "}
        every Friday.
      </p>
      <Log label="channel" value={`#${channel}`} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Validation: keep the input open until the text is valid
 * -----------------------------------------------------------------------------*/

const MAX_USERNAME = 20

function usernameError(text: string) {
  if (text.length < 3) return "Use at least 3 characters."
  if (!/^[a-z0-9_]+$/.test(text))
    return "Use lowercase letters, numbers and underscores."
  return null
}

export function EditableValidation() {
  const [username, setUsername] = useState("ada_lovelace")
  const [error, setError] = useState<string | null>(null)

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => username,
    validate({ text }) {
      const message = usernameError(text)
      setError(message)
      return message == null
    },
    onEditingValueChange: () => setError(null),
    onCommit: ({ text }) => setUsername(text),
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Profile}>
        <span className={styles.Avatar} aria-hidden>
          AL
        </span>
        <div>
          <strong>Ada Lovelace</strong>
          <div className={styles.Handle}>
            @
            <span className={styles.Area} data-fit="">
              <input
                className={styles.Input}
                {...api.getInputProps()}
                aria-label="Username"
                maxLength={MAX_USERNAME}
                aria-invalid={error != null || undefined}
                aria-describedby="username-hint"
              />
              <span {...api.getPreviewProps()}>{username}</span>
            </span>
            {api.editing && (
              <span className={styles.Count}>
                {api.inputValue.length}/{MAX_USERNAME}
              </span>
            )}
          </div>
        </div>
      </div>
      {error ? (
        <div className={styles.Error} id="username-hint" role="alert">
          {error}
        </div>
      ) : (
        <div className={styles.Hint} id="username-hint">
          3–20 lowercase letters, numbers or underscores.
        </div>
      )}
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Save and cancel: your own buttons
 * -----------------------------------------------------------------------------*/

export function EditableSaveCancel() {
  const [bio, setBio] = useState("We design the tools our teams use every day.")
  const [discardOutside, setDiscardOutside] = useState(false)
  const [last, setLast] = useState<string>()
  const actionsRef = useRef<HTMLDivElement>(null)

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => bio,
    // Save and Cancel keep the edit open until pressed
    onInteractOutside(details) {
      if (actionsRef.current?.contains(details.target as Node)) {
        details.preventDefault()
      }
    },
    onCommit({ text, reason }) {
      setLast(`onCommit · ${reason}`)
      if (discardOutside && reason === "interact-outside") return
      setBio(text.trim())
    },
    onCancel: ({ reason }) => setLast(`onCancel · ${reason}`),
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <section className={styles.Team}>
        <h3>Design team</h3>
        <div className={styles.Area}>
          <input
            className={styles.Input}
            {...api.getInputProps()}
            aria-label="Team bio"
          />
          <span {...api.getPreviewProps()}>{bio}</span>
        </div>
        <div className={styles.SubmitActions} ref={actionsRef}>
          {api.editing ? (
            <>
              <button
                type="button"
                className={styles.CommitTrigger}
                onClick={() => api.commit()}
              >
                Save
              </button>
              <button
                type="button"
                className={styles.CancelTrigger}
                onClick={() => api.cancel()}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.EditTrigger}
              onClick={() => api.edit()}
            >
              <LuPencil /> Edit bio
            </button>
          )}
        </div>
      </section>
      <label className={styles.Toggle}>
        <input
          type="checkbox"
          checked={discardOutside}
          onChange={(event) => setDiscardOutside(event.target.checked)}
        />
        Discard when clicking away
      </label>
      <Log label="last" value={show(last)} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Controlled edit: rename from a menu
 * -----------------------------------------------------------------------------*/

export function EditableControlledEdit() {
  const [title, setTitle] = useState("Weekly signups")
  const [editingValue, setEditingValue] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const service = useMachine(editable.machine, {
    id: useId(),
    activationMode: "manual",
    getValueText: () => title,
    editingValue,
    onEditingValueChange: (details) => setEditingValue(details.editingValue),
    onCommit: ({ text }) => setTitle(text.trim() || title),
    finalFocusEl: () => triggerRef.current,
  })
  const api = editable.connect(service, normalizeProps)

  const menuService = useMachine(menu.machine, {
    id: useId(),
    // the title input takes focus, not the trigger
    finalFocusEl: false,
    onSelect({ value }) {
      if (value === "rename") setEditingValue("")
    },
  })
  const menuApi = menu.connect(menuService, normalizeProps)

  return (
    <Stack>
      <div className={styles.Widget}>
        <header>
          <div className={styles.Area}>
            <input
              className={styles.Input}
              {...api.getInputProps()}
              aria-label="Widget title"
            />
            <span {...api.getPreviewProps()}>{title}</span>
          </div>
          <button
            ref={triggerRef}
            className={styles.IconButton}
            aria-label="Widget actions"
            {...menuApi.getTriggerProps()}
          >
            <LuEllipsis />
          </button>
        </header>
        <strong>1,284</strong>
        <small>+12% from last week</small>
      </div>
      <Portal>
        <div
          className={menuStyles.Positioner}
          {...menuApi.getPositionerProps()}
        >
          <div className={menuStyles.Content} {...menuApi.getContentProps()}>
            <div {...menuApi.getListProps()}>
              <div
                className={menuStyles.Item}
                {...menuApi.getItemProps({ value: "rename" })}
              >
                Rename
              </div>
              <div
                className={menuStyles.Item}
                {...menuApi.getItemProps({ value: "duplicate" })}
              >
                Duplicate
              </div>
            </div>
          </div>
        </div>
      </Portal>
      <Log label="editingValue" value={show(api.editingValue)} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Notes: a textarea
 * -----------------------------------------------------------------------------*/

export function EditableNotes() {
  const [notes, setNotes] = useState(
    "Leave it with the concierge.\nRing twice after 6pm.",
  )

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: () => notes,
    onCommit: ({ text }) => setNotes(text.trim()),
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <section className={styles.Order}>
        <header>
          <h3>Order #1042</h3>
          <small>Arrives Thursday</small>
        </header>
        <div className={styles.FieldLabel}>Delivery instructions</div>
        <div className={styles.Area}>
          <textarea
            className={styles.Input}
            rows={3}
            {...(api.getInputProps() as React.ComponentProps<"textarea">)}
            aria-label="Delivery instructions"
          />
          <span
            {...api.getPreviewProps()}
            data-placeholder={notes ? undefined : ""}
          >
            {notes || "Add instructions for the courier"}
          </span>
        </div>
      </section>
      <Log label="save with" value="Cmd/Ctrl + Enter" />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * File list: double-click, type to replace, locked items
 * -----------------------------------------------------------------------------*/

const initialFiles = [
  { id: "1", name: "Meeting notes.txt", size: "4 KB" },
  { id: "2", name: "Garden plan.pdf", size: "1.2 MB" },
  { id: "3", name: "Porch at dusk.jpg", size: "3.8 MB" },
  { id: "4", name: "Contract.pdf", size: "220 KB", locked: true },
]

export function EditableList() {
  const [files, setFiles] = useState(initialFiles)
  const [error, setError] = useState<string | null>(null)
  const nameOf = (value: string) =>
    files.find((file) => file.id === value)?.name ?? ""

  const service = useMachine(editable.machine, {
    id: useId(),
    activationMode: "dblclick",
    getValueText: nameOf,
    canEdit: (value) => !files.find((file) => file.id === value)?.locked,
    validate({ value, text }) {
      const name = text.trim()
      const taken = files.some(
        (file) => file.id !== value && file.name === name,
      )
      setError(
        name === ""
          ? "Enter a name."
          : taken
            ? `“${name}” already exists.`
            : null,
      )
      return name !== "" && !taken
    },
    onEditingValueChange: () => setError(null),
    onCommit({ value, text }) {
      setFiles((prev) =>
        prev.map((file) =>
          file.id === value ? { ...file, name: text.trim() } : file,
        ),
      )
    },
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <Stack>
      <div>
        <ul className={styles.List}>
          {files.map((file) => (
            <li key={file.id}>
              <div className={styles.Area}>
                {api.isEditing(file.id) ? (
                  <input
                    className={styles.Input}
                    {...api.getInputProps()}
                    aria-label={`Rename ${file.name}`}
                    aria-invalid={error != null || undefined}
                  />
                ) : (
                  <span
                    {...mergeProps(api.getPreviewProps({ value: file.id }), {
                      onKeyDown(event: React.KeyboardEvent) {
                        // a printable key replaces the name, as in a file manager
                        if (!isPrintableKey(event)) return
                        event.preventDefault()
                        api.edit({ value: file.id, text: event.key })
                      },
                    })}
                  >
                    {file.name}
                  </span>
                )}
              </div>
              <small>{file.locked ? "Locked" : file.size}</small>
              <button
                className={styles.IconButton}
                type="button"
                aria-label={`Rename ${file.name}`}
                hidden={api.isEditing(file.id)}
                disabled={!api.isEditable(file.id)}
                onClick={() => api.edit({ value: file.id })}
              >
                <LuPencil />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p className={styles.Error} role="alert">
          {error}
        </p>
      )}
      <Log label="editingValue" value={show(api.editingValue)} />
    </Stack>
  )
}

function isPrintableKey(event: React.KeyboardEvent) {
  return (
    event.key.length === 1 &&
    event.key !== " " &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  )
}
