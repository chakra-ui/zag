import * as dialog from "@zag-js/dialog"
import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useRef, useState } from "react"
import { HiOutlineAdjustments, HiX } from "react-icons/hi"
import { Presence } from "../../components/docs/presence"
import dialogStyles from "../../styles/machines/dialog.module.css"
import styles from "../../styles/machines/popover.module.css"
import { Ghost, Log, Logs, Row, Stack, show } from "./shared"

function usePopover(props: Partial<popover.Props> = {}) {
  const service = useMachine(popover.machine, { id: useId(), ...props })
  return popover.connect(service, normalizeProps)
}

function Popup(props: {
  api: popover.Api
  title: string
  description?: string
  arrow?: boolean
  children?: React.ReactNode
}) {
  const { api } = props
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          {props.arrow && (
            <div className={styles.Arrow} {...api.getArrowProps()}>
              <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
            </div>
          )}
          <div className={styles.Header}>
            <div className={styles.Title} {...api.getTitleProps()}>
              {props.title}
            </div>
            {props.description && (
              <p className={styles.Description} {...api.getDescriptionProps()}>
                {props.description}
              </p>
            )}
          </div>
          {props.children}
          <button
            className={styles.CloseTrigger}
            {...api.getCloseTriggerProps()}
          >
            <HiX />
          </button>
        </div>
      </div>
    </Portal>
  )
}

function SharePopup(props: { api: popover.Api; arrow?: boolean }) {
  return (
    <Popup
      api={props.api}
      arrow={props.arrow}
      title="Share this page"
      description="Anyone with the link can view it."
    >
      <div className={styles.InputRow}>
        <input
          className={styles.Input}
          aria-label="Link"
          readOnly
          defaultValue="zagjs.com/components/popover"
        />
        <button className={styles.Button} data-variant="solid">
          Copy
        </button>
      </div>
    </Popup>
  )
}

function Trigger(props: {
  api: popover.Api
  value?: string
  children?: React.ReactNode
}) {
  return (
    <button
      className={styles.Trigger}
      {...props.api.getTriggerProps({ value: props.value })}
    >
      {props.children ?? "Share"}
    </button>
  )
}

export function PopoverInitialFocus() {
  const inputRef = useRef<HTMLInputElement>(null)
  const api = usePopover({ initialFocusEl: () => inputRef.current })
  return (
    <Stack align="center">
      <Trigger api={api}>Rename</Trigger>
      <Popup api={api} title="Rename file">
        <input
          ref={inputRef}
          className={styles.Input}
          aria-label="File name"
          defaultValue="quarterly-report.pdf"
        />
        <div className={styles.Footer}>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Save
          </button>
        </div>
      </Popup>
    </Stack>
  )
}

const modalModes = [
  { value: false, label: "false" },
  { value: "trap-focus", label: "trap-focus" },
  { value: true, label: "true" },
] as const

const modalHints = {
  false: "Tab or click outside closes it.",
  "trap-focus":
    "Tab stays here, but the page can still be scrolled and clicked.",
  true: "Tab stays here, and the page behind can't be clicked or scrolled.",
}

export function PopoverModal() {
  const [modal, setModal] = useState<popover.Props["modal"]>(true)
  const api = usePopover({ modal })
  return (
    <Stack align="center">
      <Row>
        {modalModes.map((mode) => (
          <Ghost
            key={mode.label}
            aria-pressed={modal === mode.value}
            onClick={() => setModal(mode.value)}
          >
            {mode.label}
          </Ghost>
        ))}
      </Row>
      <Trigger api={api}>Add comment</Trigger>
      <Popup
        api={api}
        title="Add comment"
        description={modalHints[String(modal) as keyof typeof modalHints]}
      >
        <textarea className={styles.Textarea} aria-label="Comment" />
        <div className={styles.Footer}>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Post
          </button>
        </div>
      </Popup>
    </Stack>
  )
}

export function PopoverCloseBehavior() {
  const [note, setNote] = useState("")
  const api = usePopover({
    // Keep unsaved work: Escape and outside presses don't close it
    dismissable: () => note === "",
    onOpenChange: (details) => {
      if (!details.open) setNote("")
    },
  })
  return (
    <Stack align="center">
      <Trigger api={api}>Add note</Trigger>
      <Popup
        api={api}
        title="Add note"
        description="Esc and outside clicks are ignored until you save or discard."
      >
        <textarea
          className={styles.Textarea}
          aria-label="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <div className={styles.Footer}>
          <button className={styles.Button} onClick={() => api.setOpen(false)}>
            Discard
          </button>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Save
          </button>
        </div>
      </Popup>
    </Stack>
  )
}

export function PopoverForm() {
  const [name, setName] = useState("Ada Okafor")
  const api = usePopover()
  return (
    <Stack align="center">
      <Trigger api={api}>Edit profile</Trigger>
      <Popup api={api} title="Edit profile">
        <form
          className={styles.Form}
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setName(String(data.get("name")))
            api.setOpen(false)
          }}
        >
          <label className={styles.Field}>
            <span className={styles.Label}>Name</span>
            <input className={styles.Input} name="name" defaultValue={name} />
          </label>
          <div className={styles.Footer}>
            <button className={styles.Button} data-variant="solid">
              Save
            </button>
          </div>
        </form>
      </Popup>
      <Log label="saved" value={name} />
    </Stack>
  )
}

export function PopoverNested() {
  const [access, setAccess] = useState("Can view")
  const outer = usePopover()
  const inner = usePopover({ positioning: { placement: "right-start" } })
  return (
    <Stack align="center">
      <Trigger api={outer} />
      <Popup
        api={outer}
        arrow
        title="Share this page"
        description="Choose what people with the link can do."
      >
        <div className={styles.InputRow}>
          <span className={styles.Description}>People with the link</span>
          <button className={styles.Trigger} {...inner.getTriggerProps()}>
            {access}
          </button>
        </div>
        <Popup api={inner} arrow title="Access">
          <div className={styles.Checks}>
            {["Can view", "Can comment", "Can edit"].map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="access"
                  checked={access === option}
                  onChange={() => {
                    setAccess(option)
                    inner.setOpen(false)
                  }}
                />{" "}
                {option}
              </label>
            ))}
          </div>
        </Popup>
      </Popup>
    </Stack>
  )
}

export function PopoverControlled() {
  const [open, setOpen] = useState(false)
  const api = usePopover({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack align="center">
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setOpen((current) => !current)}>
          {open ? "Close" : "Open"} from outside
        </Ghost>
      </Row>
      <SharePopup api={api} />
    </Stack>
  )
}

export function PopoverArrow() {
  const api = usePopover()
  return (
    <Stack align="center">
      <Trigger api={api} />
      <SharePopup api={api} arrow />
    </Stack>
  )
}

export function PopoverPlacement() {
  const api = usePopover({
    positioning: { placement: "right-start", gutter: 12 },
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <SharePopup api={api} arrow />
    </Stack>
  )
}

export function PopoverAnchor() {
  const api = usePopover({ positioning: { placement: "bottom-start" } })
  return (
    <Stack align="center">
      <div className={styles.Search} {...api.getAnchorProps()}>
        <input aria-label="Search orders" placeholder="Search orders" />
        <button
          className={styles.IconTrigger}
          aria-label="Filters"
          {...api.getTriggerProps()}
        >
          <HiOutlineAdjustments />
        </button>
      </div>
      <Popup api={api} title="Filters">
        <div className={styles.Checks}>
          <label>
            <input type="checkbox" defaultChecked /> Paid
          </label>
          <label>
            <input type="checkbox" /> Refunded
          </label>
          <label>
            <input type="checkbox" /> Shipped
          </label>
        </div>
      </Popup>
    </Stack>
  )
}

export function PopoverOpenChange() {
  const [details, setDetails] = useState<popover.OpenChangeDetails>()
  const api = usePopover({ onOpenChange: setDetails })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <SharePopup api={api} />
      <Logs>
        <Log label="open" value={show(details?.open)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

const people = [
  { value: "ada", name: "Ada Okafor", role: "Design engineer" },
  { value: "lin", name: "Lin Park", role: "Accessibility lead" },
  { value: "sam", name: "Sam Rivera", role: "Adapter maintainer" },
]

export function PopoverMultipleTriggers() {
  const api = usePopover({ positioning: { placement: "bottom" } })
  return (
    <Stack align="center">
      <Row>
        {people.map((p) => (
          <Trigger key={p.value} api={api} value={p.value}>
            {p.name.split(" ")[0]}
          </Trigger>
        ))}
      </Row>
      <PeoplePopup api={api} />
      <Log label="triggerValue" value={show(api.triggerValue)} />
    </Stack>
  )
}

/** Slides between people as the active trigger changes */
function PeoplePopup(props: { api: popover.Api }) {
  const { api } = props
  return (
    <Portal>
      <div className={styles.AnimatedPositioner} {...api.getPositionerProps()}>
        <Presence className={styles.AnimatedArrow} {...api.getArrowProps()}>
          <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
        </Presence>
        <Presence className={styles.Viewport} {...api.getViewportProps()}>
          {api.getContentValues().map((value) => {
            const person = people.find((p) => p.value === value)!
            return (
              <Presence
                key={value}
                className={styles.Slide}
                {...api.getContentProps({ value })}
              >
                <div className={styles.Title} {...api.getTitleProps({ value })}>
                  {person.name}
                </div>
                <p
                  className={styles.Description}
                  {...api.getDescriptionProps({ value })}
                >
                  {person.role}
                </p>
              </Presence>
            )
          })}
        </Presence>
      </div>
    </Portal>
  )
}

export function PopoverAnimated() {
  const api = usePopover({ positioning: { placement: "bottom" } })
  return (
    <Stack align="center">
      <Row>
        {people.map((p) => (
          <Trigger key={p.value} api={api} value={p.value}>
            {p.name.split(" ")[0]}
          </Trigger>
        ))}
      </Row>
      <PeoplePopup api={api} />
    </Stack>
  )
}

const repeatOptions = ["Never", "Daily", "Weekly", "Monthly"]

export function PopoverInDialog() {
  const [repeat, setRepeat] = useState("Never")
  const dialogService = useMachine(dialog.machine, { id: useId() })
  const dialogApi = dialog.connect(dialogService, normalizeProps)
  const api = usePopover({ positioning: { placement: "bottom-start" } })
  return (
    <Stack align="center">
      <button className={styles.Trigger} {...dialogApi.getTriggerProps()}>
        Edit event
      </button>
      <Portal>
        <div
          className={dialogStyles.Backdrop}
          {...dialogApi.getBackdropProps()}
        />
        <div
          className={dialogStyles.Positioner}
          {...dialogApi.getPositionerProps()}
        >
          <div
            className={dialogStyles.Content}
            {...dialogApi.getContentProps()}
          >
            <div className={dialogStyles.Header}>
              <h2 className={dialogStyles.Title} {...dialogApi.getTitleProps()}>
                Edit event
              </h2>
              <p
                className={dialogStyles.Description}
                {...dialogApi.getDescriptionProps()}
              >
                Changes apply to every attendee.
              </p>
            </div>
            <div className={dialogStyles.Fields}>
              <label className={dialogStyles.Field}>
                <span className={dialogStyles.Label}>Title</span>
                <input
                  className={dialogStyles.Input}
                  defaultValue="Design review"
                />
              </label>
              <div className={dialogStyles.Field}>
                <span className={dialogStyles.Label}>Repeat</span>
                <button className={styles.Trigger} {...api.getTriggerProps()}>
                  {repeat}
                </button>
              </div>
            </div>
            <Popup api={api} title="Repeat">
              <div className={styles.Checks}>
                {repeatOptions.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name="repeat"
                      checked={repeat === option}
                      onChange={() => {
                        setRepeat(option)
                        api.setOpen(false)
                      }}
                    />{" "}
                    {option}
                  </label>
                ))}
              </div>
            </Popup>
            <button
              className={dialogStyles.CloseTrigger}
              aria-label="Close"
              {...dialogApi.getCloseTriggerProps()}
            >
              <HiX />
            </button>
          </div>
        </div>
      </Portal>
    </Stack>
  )
}

const notifications = [
  "Lin commented on Roadmap",
  "Sam shared budget.xlsx",
  "Ada mentioned you in Design review",
]

export function PopoverPersistentElements() {
  const [unread, setUnread] = useState(notifications)
  const [toast, setToast] = useState(false)
  const toastRef = useRef<HTMLDivElement>(null)
  const api = usePopover({ persistentElements: [() => toastRef.current] })
  return (
    <Stack align="center">
      {toast && (
        <div ref={toastRef} className={styles.Toast} role="status">
          Marked all as read
          <button
            className={styles.Button}
            onClick={() => {
              setUnread(notifications)
              setToast(false)
            }}
          >
            Undo
          </button>
        </div>
      )}
      <Trigger api={api}>Notifications · {unread.length}</Trigger>
      <Popup api={api} title="Notifications">
        {unread.length > 0 ? (
          <ul className={styles.List}>
            {unread.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.Description}>You're all caught up.</p>
        )}
        <div className={styles.Footer}>
          <button
            className={styles.Button}
            disabled={unread.length === 0}
            onClick={() => {
              setUnread([])
              setToast(true)
            }}
          >
            Mark all as read
          </button>
        </div>
      </Popup>
    </Stack>
  )
}

export function PopoverSelection() {
  const [open, setOpen] = useState(false)
  const [quote, setQuote] = useState("")
  const rectRef = useRef<DOMRect | null>(null)
  const api = usePopover({
    open,
    onOpenChange: (details) => setOpen(details.open),
    initialFocusEl: false,
    positioning: {
      placement: "top",
      getAnchorRect: () => rectRef.current,
    },
  })

  function onSelect() {
    const selection = window.getSelection()
    const text = selection?.toString().trim()
    if (!selection || !text) return
    rectRef.current = selection.getRangeAt(0).getBoundingClientRect()
    setQuote(text)
    setOpen(true)
    api.reposition()
  }

  return (
    <Stack align="center">
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- reads the text selection */}
      <p className={styles.Passage} onMouseUp={onSelect} onKeyUp={onSelect}>
        Popovers work best for short, focused tasks, like sharing a link,
        renaming a file or picking a few filters. For anything longer, use a
        dialog.
      </p>
      <span className={styles.Hint}>Select some text to comment on it.</span>
      <Popup api={api} arrow title="Comment">
        <blockquote className={styles.Quote}>{quote}</blockquote>
        <div className={styles.Footer}>
          <button
            className={styles.Button}
            data-variant="solid"
            onClick={() => setOpen(false)}
          >
            Comment
          </button>
        </div>
      </Popup>
    </Stack>
  )
}
