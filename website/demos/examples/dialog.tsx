import * as dialog from "@zag-js/dialog"
import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useLayoutEffect, useRef, useState } from "react"
import { LuChevronDown, LuX } from "react-icons/lu"
import styles from "../../styles/machines/dialog.module.css"
import menuStyles from "../../styles/machines/menu.module.css"
import { Ghost, Log, Logs, Row, Stack } from "./shared"

function useDialog(props: Partial<dialog.Props> = {}) {
  const service = useMachine(dialog.machine, { id: useId(), ...props })
  return dialog.connect(service, normalizeProps)
}

function Trigger(props: { api: dialog.Api; label?: string }) {
  return (
    <button className={styles.Trigger} {...props.api.getTriggerProps()}>
      {props.label ?? "Edit profile"}
    </button>
  )
}

function Content(props: {
  api: dialog.Api
  title?: string
  description?: string
  /** Scroll the page around a tall dialog instead of its body */
  scroll?: "page"
  children?: React.ReactNode
}) {
  const { api } = props
  return (
    <Portal>
      {api.modal === true && (
        <div className={styles.Backdrop} {...api.getBackdropProps()} />
      )}
      <div
        className={styles.Positioner}
        data-scroll={props.scroll}
        {...api.getPositionerProps()}
      >
        <div
          className={styles.Content}
          data-scroll={props.scroll}
          {...api.getContentProps()}
        >
          <div className={styles.Header}>
            <h2 className={styles.Title} {...api.getTitleProps()}>
              {props.title ?? "Edit profile"}
            </h2>
            <p className={styles.Description} {...api.getDescriptionProps()}>
              {props.description ?? "Changes show on your public profile."}
            </p>
          </div>
          {props.children ?? <ProfileForm api={api} />}
          <button
            className={styles.CloseTrigger}
            aria-label="Close"
            {...api.getCloseTriggerProps()}
          >
            <LuX />
          </button>
        </div>
      </div>
    </Portal>
  )
}

function ProfileForm(props: {
  api: dialog.Api
  inputRef?: React.Ref<HTMLInputElement>
}) {
  return (
    <>
      <div className={styles.Fields}>
        <label className={styles.Field}>
          <span className={styles.Label}>Name</span>
          <input className={styles.Input} defaultValue="Ada Lovelace" />
        </label>
        <label className={styles.Field}>
          <span className={styles.Label}>Username</span>
          <input
            ref={props.inputRef}
            className={styles.Input}
            defaultValue="ada"
          />
        </label>
      </div>
      <Footer>
        <button
          className={styles.Button}
          onClick={() => props.api.setOpen(false)}
        >
          Cancel
        </button>
        <button
          className={styles.Button}
          data-variant="solid"
          onClick={() => props.api.setOpen(false)}
        >
          Save
        </button>
      </Footer>
    </>
  )
}

function Footer(props: { children: React.ReactNode }) {
  return <div className={styles.Footer}>{props.children}</div>
}

export function DialogInitialFocus() {
  const usernameRef = useRef<HTMLInputElement>(null)
  const afterRef = useRef<HTMLButtonElement>(null)
  const api = useDialog({
    initialFocusEl: () => usernameRef.current,
    finalFocusEl: () => afterRef.current,
  })
  return (
    <Stack>
      <Row>
        <Trigger api={api} />
        <Ghost ref={afterRef}>Focused on close</Ghost>
      </Row>
      <Content api={api}>
        <ProfileForm api={api} inputRef={usernameRef} />
      </Content>
      <Logs>
        <Log label="initialFocusEl" value="username" />
        <Log label="finalFocusEl" value="the button beside" />
      </Logs>
    </Stack>
  )
}

const modes: dialog.ModalMode[] = [true, "trap-focus", false]

export function DialogModal() {
  const [modal, setModal] = useState<dialog.ModalMode>(true)
  const [count, setCount] = useState(0)
  const api = useDialog({ modal })
  return (
    <Stack>
      <Row>
        {modes.map((mode) => (
          <Ghost
            key={String(mode)}
            aria-pressed={modal === mode}
            onClick={() => setModal(mode)}
          >
            {JSON.stringify(mode)}
          </Ghost>
        ))}
      </Row>
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setCount((n) => n + 1)}>Click behind</Ghost>
      </Row>
      <Content
        api={api}
        description="Try scrolling the page, tabbing out, and clicking the button behind."
      />
      <Logs>
        <Log label="modal" value={JSON.stringify(modal)} />
        <Log label="clicks behind" value={count} />
      </Logs>
    </Stack>
  )
}

export function DialogInteractOutside() {
  const api = useDialog({ dismissable: dialog.isDismissedFromInside })
  return (
    <Stack>
      <Trigger api={api} />
      <Content
        api={api}
        description="Clicking outside won't close this dialog. Use a button or Esc."
      />
      <Log label="dismissable" value="isDismissedFromInside" />
    </Stack>
  )
}

export function DialogEscape() {
  const api = useDialog({
    dismissable: ({ reason }) => reason !== "escape-key",
  })
  return (
    <Stack>
      <Trigger api={api} />
      <Content
        api={api}
        description="Esc won't close this dialog. Use a button or click outside."
      />
      <Log label="dismissable" value='reason !== "escape-key"' />
    </Stack>
  )
}

export function DialogUnsavedChanges() {
  const [reply, setReply] = useState("")
  const [refused, setRefused] = useState<string>()
  const dirty = reply.length > 0
  const api = useDialog({
    dismissable({ reason }) {
      if (!dirty) return true
      setRefused(reason)
      return false
    },
    onOpenChange({ open }) {
      if (open) setRefused(undefined)
    },
  })
  const close = () => {
    setReply("")
    api.setOpen(false)
  }
  return (
    <Stack>
      <Trigger api={api} label="Reply" />
      <Content
        api={api}
        title="Reply to Grace"
        description="Start typing, then press Esc or click outside."
      >
        <blockquote className={styles.Quote}>
          Can we ship the date fix before the Friday release?
        </blockquote>
        <textarea
          className={styles.Textarea}
          aria-label="Reply"
          placeholder="Write a reply…"
          value={reply}
          onChange={(event) => setReply(event.currentTarget.value)}
        />
        <Footer>
          <button
            className={styles.Button}
            data-variant="danger"
            onClick={close}
          >
            Discard
          </button>
          <button
            className={styles.Button}
            data-variant="solid"
            disabled={!dirty}
            onClick={close}
          >
            Send reply
          </button>
        </Footer>
      </Content>
      <Logs>
        <Log label="dismissable" value={String(!dirty)} />
        <Log label="refused" value={refused ?? "—"} />
      </Logs>
    </Stack>
  )
}

export function DialogOpenChange() {
  const [details, setDetails] = useState<dialog.OpenChangeDetails>()
  const api = useDialog({ onOpenChange: setDetails })
  return (
    <Stack>
      <Trigger api={api} />
      <Content api={api} />
      <Logs>
        <Log label="open" value={String(details?.open ?? false)} />
        <Log label="reason" value={details?.reason ?? "—"} />
      </Logs>
    </Stack>
  )
}

export function DialogControlled() {
  const [open, setOpen] = useState(false)
  const api = useDialog({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack>
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setOpen(true)}>Open from outside</Ghost>
      </Row>
      <Content api={api} />
      <Log label="open" value={String(open)} />
    </Stack>
  )
}

const releaseNotes = [
  [
    "Range presets",
    "Pick last week, last month or a custom range in one click.",
  ],
  ["Time zones", "Dates follow the browser's zone unless you pass one."],
  ["Faster search", "Results show up as you type, even across 10,000 items."],
  [
    "Unavailable days",
    "Mark holidays and booked days so they can't be picked.",
  ],
  [
    "Keyboard paging",
    "Page Up and Page Down jump a month; add Shift for a year.",
  ],
  ["Week numbers", "Show ISO week numbers beside each row of the calendar."],
  ["Right-to-left", "Arrows, paging and layout flip for Arabic and Hebrew."],
  ["Smaller bundle", "The calendar ships 18% less code than the last release."],
  ["Form reset", "Resetting a form puts the date back to its default."],
  ["Bug fixes", "Twelve fixes for focus, typing and month boundaries."],
]

export function DialogScrollable() {
  const api = useDialog()
  return (
    <Stack>
      <Trigger api={api} label="What's new" />
      <Content
        api={api}
        title="What's new in 2.4"
        description="Released December 1, 2026"
      >
        <div
          className={styles.Body}
          tabIndex={0}
          role="region"
          aria-label="Release notes"
        >
          {releaseNotes.map(([title, body]) => (
            <p key={title}>
              <strong>{title}.</strong> {body}
            </p>
          ))}
        </div>
        <Footer>
          <button className={styles.Button} onClick={() => api.setOpen(false)}>
            Remind me later
          </button>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Got it
          </button>
        </Footer>
      </Content>
    </Stack>
  )
}

const shortcuts = [
  [
    "General",
    [
      ["Open search", "⌘ K"],
      ["Show shortcuts", "?"],
      ["Toggle sidebar", "⌘ \\"],
      ["Open settings", "⌘ ,"],
    ],
  ],
  [
    "Navigation",
    [
      ["Next item", "J"],
      ["Previous item", "K"],
      ["Go to inbox", "G I"],
      ["Go to projects", "G P"],
      ["Back", "⌘ ["],
    ],
  ],
  [
    "Editing",
    [
      ["Bold", "⌘ B"],
      ["Italic", "⌘ I"],
      ["Link", "⌘ K"],
      ["Undo", "⌘ Z"],
      ["Redo", "⇧ ⌘ Z"],
    ],
  ],
  [
    "Selection",
    [
      ["Select item", "X"],
      ["Select all", "⌘ A"],
      ["Extend up", "⇧ ↑"],
      ["Extend down", "⇧ ↓"],
      ["Clear", "Esc"],
    ],
  ],
  [
    "Issues",
    [
      ["New issue", "C"],
      ["Assign to me", "I"],
      ["Set priority", "P"],
      ["Add label", "L"],
      ["Close issue", "⌘ ⏎"],
    ],
  ],
] as const

export function DialogPageScroll() {
  const api = useDialog()
  return (
    <Stack>
      <Trigger api={api} label="Keyboard shortcuts" />
      <Content
        api={api}
        scroll="page"
        title="Keyboard shortcuts"
        description="Grouped by where they work."
      >
        {shortcuts.map(([group, rows]) => (
          <section key={group} className={styles.Section}>
            <h3>{group}</h3>
            <dl className={styles.Shortcuts}>
              {rows.map(([action, keys]) => (
                <div key={action}>
                  <dt>{action}</dt>
                  <dd>
                    <kbd>{keys}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </Content>
    </Stack>
  )
}

export function DialogForm() {
  const [scheduled, setScheduled] = useState("—")
  const api = useDialog()

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setScheduled(
      `${data.get("title")}, ${data.get("date")}, ${data.get("length")}`,
    )
    api.setOpen(false)
  }

  return (
    <Stack>
      <Trigger api={api} label="Schedule" />
      <Content
        api={api}
        title="Schedule a meeting"
        description="Leave a field empty and Schedule won't close the dialog."
      >
        <form className={styles.Form} onSubmit={onSubmit}>
          <div className={styles.Fields}>
            <label className={styles.Field}>
              <span className={styles.Label}>Title</span>
              <input className={styles.Input} name="title" required />
            </label>
            <div className={styles.FieldRow}>
              <label className={styles.Field}>
                <span className={styles.Label}>Date</span>
                <input
                  className={styles.Input}
                  name="date"
                  type="date"
                  required
                />
              </label>
              <label className={styles.Field}>
                <span className={styles.Label}>Length</span>
                <select
                  className={styles.Input}
                  name="length"
                  defaultValue="30 min"
                >
                  <option>15 min</option>
                  <option>30 min</option>
                  <option>1 hour</option>
                </select>
              </label>
            </div>
          </div>
          <Footer>
            <button
              type="button"
              className={styles.Button}
              onClick={() => api.setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.Button}
              data-variant="solid"
            >
              Schedule
            </button>
          </Footer>
        </form>
      </Content>
      <Log label="scheduled" value={scheduled} />
    </Stack>
  )
}

const photos = [
  { id: "coast", title: "Coastline at dusk" },
  { id: "desert", title: "Dunes at noon" },
  { id: "forest", title: "Forest after rain" },
]

function Thumbnail(props: {
  api: dialog.Api
  photo: (typeof photos)[number]
  onOpen: (element: HTMLElement) => void
}) {
  const triggerProps = props.api.getTriggerProps({ value: props.photo.id })
  return (
    <button
      className={styles.Thumb}
      data-photo={props.photo.id}
      aria-label={props.photo.title}
      {...triggerProps}
      onClick={(event) => {
        // Remember where it opened from before the dialog shows
        props.onOpen(event.currentTarget)
        triggerProps.onClick?.(event)
      }}
    />
  )
}

export function DialogUncontained() {
  const api = useDialog()
  const index = photos.findIndex((photo) => photo.id === api.triggerValue)
  const photo = photos[index] ?? photos[0]
  const contentRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLElement | null>(null)

  // Grow the photo out of the thumbnail that opened it, before the first paint
  useLayoutEffect(() => {
    const content = contentRef.current
    const image = imageRef.current
    const thumb = thumbRef.current
    if (!api.open || !content || !image || !thumb) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

    content.getAnimations().forEach((animation) => animation.cancel())

    const from = thumb.getBoundingClientRect()
    const to = image.getBoundingClientRect()
    const box = content.getBoundingClientRect()

    const originX = to.left + to.width / 2 - box.left
    const originY = to.top + to.height / 2 - box.top
    const dx = from.left + from.width / 2 - (to.left + to.width / 2)
    const dy = from.top + from.height / 2 - (to.top + to.height / 2)

    content.style.transformOrigin = `${originX}px ${originY}px`
    content.animate(
      [
        { translate: `${dx}px ${dy}px`, scale: from.width / to.width },
        { translate: "0 0", scale: 1 },
      ],
      { duration: 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
    )
  }, [api.open])

  return (
    <Stack>
      <Row>
        {photos.map((photo) => (
          <Thumbnail
            key={photo.id}
            api={api}
            photo={photo}
            onOpen={(element) => (thumbRef.current = element)}
          />
        ))}
      </Row>
      <Portal>
        <div className={styles.Backdrop} {...api.getBackdropProps()} />
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div
            className={styles.Uncontained}
            {...api.getContentProps()}
            ref={contentRef}
          >
            <button
              className={styles.Button}
              data-shape="round"
              aria-label="Close"
              {...api.getCloseTriggerProps()}
            >
              <LuX />
            </button>
            <figure className={styles.Photo}>
              <div
                ref={imageRef}
                className={styles.Image}
                data-photo={photo.id}
                role="img"
                aria-label={photo.title}
              />
              <figcaption>
                <h2 {...api.getTitleProps()}>{photo.title}</h2>
                <span>
                  {index + 1} of {photos.length}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </Portal>
    </Stack>
  )
}

export function DialogAlert() {
  const [result, setResult] = useState("—")
  const cancelRef = useRef<HTMLButtonElement>(null)
  const api = useDialog({
    role: "alertdialog",
    initialFocusEl: () => cancelRef.current,
  })
  const close = (value: string) => {
    setResult(value)
    api.setOpen(false)
  }
  return (
    <Stack>
      <Trigger api={api} label="Delete project" />
      <Content
        api={api}
        title="Delete project?"
        description="This permanently deletes the project and its files."
      >
        <Footer>
          <button
            ref={cancelRef}
            className={styles.Button}
            onClick={() => close("cancelled")}
          >
            Cancel
          </button>
          <button
            className={styles.Button}
            data-variant="danger"
            onClick={() => close("deleted")}
          >
            Delete
          </button>
        </Footer>
      </Content>
      <Logs>
        <Log label="role" value="alertdialog" />
        <Log label="result" value={result} />
      </Logs>
    </Stack>
  )
}

const initialMembers = [
  { id: "1", name: "Ada Lovelace", email: "ada@example.com", role: "Owner" },
  { id: "2", name: "Alan Turing", email: "alan@example.com", role: "Editor" },
  { id: "3", name: "Grace Hopper", email: "grace@example.com", role: "Viewer" },
]

const roles = ["Owner", "Editor", "Viewer"]

export function DialogMultipleTriggers() {
  const [members, setMembers] = useState(initialMembers)
  const api = useDialog()
  const member = members.find((member) => member.id === api.triggerValue)

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setMembers((prev) =>
      prev.map((item) =>
        item.id === member?.id
          ? {
              ...item,
              name: String(data.get("name")),
              role: String(data.get("role")),
            }
          : item,
      ),
    )
    api.setOpen(false)
  }

  // Opens the row after the last one edited; focus returns to that row's button
  const editNext = () => {
    const index = members.findIndex((item) => item.id === api.triggerValue)
    api.setTriggerValue(members[(index + 1) % members.length].id)
    api.setOpen(true)
  }

  return (
    <Stack>
      <table className={styles.Table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>
              <span className={styles.VisuallyHidden}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {members.map((item) => (
            <tr key={item.id}>
              <td>
                {item.name}
                <small>{item.email}</small>
              </td>
              <td>{item.role}</td>
              <td>
                <button
                  className={styles.Button}
                  data-size="sm"
                  aria-label={`Edit ${item.name}`}
                  {...api.getTriggerProps({ value: item.id })}
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Row>
        <Ghost onClick={editNext}>Edit next</Ghost>
      </Row>
      <Content
        api={api}
        title={`Edit ${member?.name ?? "member"}`}
        description={member?.email ?? ""}
      >
        <form key={member?.id} className={styles.Form} onSubmit={save}>
          <div className={styles.FieldRow}>
            <label className={styles.Field}>
              <span className={styles.Label}>Name</span>
              <input
                className={styles.Input}
                name="name"
                defaultValue={member?.name}
                required
              />
            </label>
            <label className={styles.Field}>
              <span className={styles.Label}>Role</span>
              <select
                className={styles.Input}
                name="role"
                defaultValue={member?.role}
              >
                {roles.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </label>
          </div>
          <Footer>
            <button
              type="button"
              className={styles.Button}
              onClick={() => api.setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.Button}
              data-variant="solid"
            >
              Save
            </button>
          </Footer>
        </form>
      </Content>
      <Log label="triggerValue" value={api.triggerValue ?? "—"} />
    </Stack>
  )
}

const initialFiles = [
  { id: "1", name: "Budget.xlsx", size: "84 KB" },
  { id: "2", name: "Roadmap.pdf", size: "1.2 MB" },
  { id: "3", name: "Team photo.jpg", size: "3.6 MB" },
]

export function DialogDeleteItem() {
  const [files, setFiles] = useState(initialFiles)
  const [focused, setFocused] = useState("—")
  const listRef = useRef<HTMLTableElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const deletedRef = useRef(false)

  const api = useDialog({
    role: "alertdialog",
    initialFocusEl: () => cancelRef.current,
    // The deleted row took its trigger with it
    finalFocusEl: () => (deletedRef.current ? listRef.current : null),
    onOpenChange({ open }) {
      if (open) deletedRef.current = false
    },
  })
  const file = files.find((file) => file.id === api.triggerValue)

  const confirm = () => {
    deletedRef.current = true
    setFiles((prev) => prev.filter((item) => item.id !== file?.id))
    api.setOpen(false)
  }

  return (
    <Stack>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- shows what has focus */}
      <table
        ref={listRef}
        className={styles.Table}
        aria-label="Files"
        tabIndex={-1}
        onFocus={(event) =>
          setFocused(
            event.target === event.currentTarget
              ? "the list"
              : (event.target.ariaLabel ?? "—"),
          )
        }
      >
        <tbody>
          {files.map((item) => (
            <tr key={item.id}>
              <td>
                {item.name}
                <small>{item.size}</small>
              </td>
              <td>
                <button
                  className={styles.Button}
                  data-size="sm"
                  aria-label={`Delete ${item.name}`}
                  {...api.getTriggerProps({ value: item.id })}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {files.length === 0 && (
            <tr>
              <td>No files left</td>
            </tr>
          )}
        </tbody>
      </table>
      <Row>
        <Ghost onClick={() => setFiles(initialFiles)}>Restore files</Ghost>
      </Row>
      <Content
        api={api}
        title={`Delete ${file?.name ?? "file"}?`}
        description="You can't undo this."
      >
        <Footer>
          <button
            ref={cancelRef}
            className={styles.Button}
            onClick={() => api.setOpen(false)}
          >
            Cancel
          </button>
          <button
            className={styles.Button}
            data-variant="danger"
            onClick={confirm}
          >
            Delete
          </button>
        </Footer>
      </Content>
      <Logs>
        <Log label="finalFocusEl" value="the list, after a delete" />
        <Log label="focused" value={focused} />
      </Logs>
    </Stack>
  )
}

export function DialogFromMenu() {
  const [open, setOpen] = useState(false)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const menuService = useMachine(menu.machine, {
    id: useId(),
    onSelect({ value }) {
      if (value === "rename") setOpen(true)
    },
  })
  const menuApi = menu.connect(menuService, normalizeProps)
  const api = useDialog({
    open,
    onOpenChange: (details) => setOpen(details.open),
    // The item that opened it is gone with the menu
    finalFocusEl: () => menuTriggerRef.current,
  })
  return (
    <Stack>
      <button
        className={menuStyles.Trigger}
        {...menuApi.getTriggerProps()}
        ref={menuTriggerRef}
      >
        File actions
        <span className={menuStyles.Indicator}>
          <LuChevronDown />
        </span>
      </button>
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
                Rename…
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
      <Content api={api} title="Rename file" description="Pick a new name.">
        <label className={styles.Field}>
          <span className={styles.Label}>File name</span>
          <input className={styles.Input} defaultValue="report.pdf" />
        </label>
        <Footer>
          <button className={styles.Button} onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => setOpen(false)}
          >
            Rename
          </button>
        </Footer>
      </Content>
      <Log label="open" value={String(open)} />
    </Stack>
  )
}

const initialPeople = [
  { email: "ada@example.com", role: "Owner" },
  { email: "alan@example.com", role: "Can edit" },
]

export function DialogNested() {
  const [people, setPeople] = useState(initialPeople)
  const parent = useDialog()
  const child = useDialog()

  const invite = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email"))
    setPeople((prev) => [...prev, { email, role: "Can view" }])
    child.setOpen(false)
  }

  return (
    <Stack>
      <Trigger api={parent} label="Share" />
      <Content
        api={parent}
        title="Share “Q3 roadmap”"
        description="People here can open the document."
      >
        <ul className={styles.People}>
          {people.map((person) => (
            <li key={person.email}>
              {person.email}
              <small>{person.role}</small>
            </li>
          ))}
        </ul>
        <Footer>
          <button className={styles.Button} {...child.getTriggerProps()}>
            Invite…
          </button>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => parent.setOpen(false)}
          >
            Done
          </button>
        </Footer>
      </Content>
      <Content
        api={child}
        title="Invite to “Q3 roadmap”"
        description="They'll join as viewers. Esc goes back to Share."
      >
        <form className={styles.Form} onSubmit={invite}>
          <label className={styles.Field}>
            <span className={styles.Label}>Email</span>
            <input
              className={styles.Input}
              name="email"
              type="email"
              required
            />
          </label>
          <Footer>
            <button
              type="button"
              className={styles.Button}
              onClick={() => child.setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.Button}
              data-variant="solid"
            >
              Send invite
            </button>
          </Footer>
        </form>
      </Content>
      <Logs>
        <Log
          label="parent hasNested"
          value={String(parent.getContentState().hasNested)}
        />
        <Log
          label="child nested"
          value={String(child.getContentState().nested)}
        />
      </Logs>
    </Stack>
  )
}
