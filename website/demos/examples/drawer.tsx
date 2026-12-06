import * as drawer from "@zag-js/drawer"
import {
  normalizeProps,
  Portal,
  useMachine,
  useSyncExternalStore,
} from "@zag-js/react"
import { useId, useRef, useState } from "react"
import { LuChevronUp, LuX } from "react-icons/lu"
import { Presence } from "../../components/docs/presence"
import styles from "../../styles/machines/drawer.module.css"
import { Ghost, Log, Logs, Row, Stack, show } from "./shared"

function useDrawer(props: Partial<drawer.Props> = {}) {
  const service = useMachine(drawer.machine, { id: useId(), ...props })
  return drawer.connect(service, normalizeProps)
}

function Trigger(props: { api: drawer.Api; label?: string }) {
  return (
    <button className={styles.trigger} {...props.api.getTriggerProps()}>
      {props.label ?? "Notifications"}
    </button>
  )
}

function Sheet(props: {
  api: drawer.Api
  title?: string
  description?: string
  draggable?: boolean
  /** Render inside this element instead of over the page */
  container?: React.RefObject<HTMLDivElement | null>
  children?: React.ReactNode
}) {
  const { api } = props
  const contained = props.container ? "" : undefined
  return (
    <Portal container={props.container}>
      {(api.modal === true || props.container) && (
        <Presence
          className={styles.backdrop}
          data-contained={contained}
          {...api.getBackdropProps()}
        />
      )}
      <div
        className={styles.positioner}
        data-contained={contained}
        {...api.getPositionerProps()}
      >
        <Presence
          className={styles.content}
          {...api.getContentProps({ draggable: props.draggable })}
        >
          {api.swipeDirection === "down" && (
            <div className={styles.grabber} {...api.getGrabberProps()}>
              <div
                className={styles.grabberIndicator}
                {...api.getGrabberIndicatorProps()}
              />
            </div>
          )}
          <div className={styles.contentInner}>
            <div className={styles.header}>
              <h2 className={styles.title} {...api.getTitleProps()}>
                {props.title ?? "Notifications"}
              </h2>
              <p className={styles.description} {...api.getDescriptionProps()}>
                {props.description ??
                  "Drag the sheet down or press Esc to close."}
              </p>
            </div>
            {props.children ?? <Notifications />}
          </div>
          <button
            className={styles.closeTrigger}
            aria-label="Close"
            {...api.getCloseTriggerProps()}
          >
            <LuX />
          </button>
        </Presence>
      </div>
    </Portal>
  )
}

const notifications = [
  ["Grace commented on “Q3 roadmap”", "2 minutes ago"],
  ["Your export is ready to download", "1 hour ago"],
  ["Alan invited you to “Design review”", "Yesterday"],
]

function Notifications() {
  return (
    <ul className={styles.list}>
      {notifications.map(([text, time]) => (
        <li key={text}>
          <div>
            {text}
            <small>{time}</small>
          </div>
        </li>
      ))}
    </ul>
  )
}

const queue = [
  ["Harbor Lights", "The Quiet Hours"],
  ["Paper Planes", "Mina Okafor"],
  ["Slow Tide", "North Atlas"],
  ["Glass Garden", "Ivy & the Wire"],
  ["Lantern", "The Quiet Hours"],
  ["Static Bloom", "Deluxe Machine"],
  ["Night Bus", "Mina Okafor"],
  ["Cold Brew", "Ferro"],
  ["Low Orbit", "North Atlas"],
  ["Driftwood", "Ivy & the Wire"],
  ["Copper Sky", "Ferro"],
  ["Last Light", "Deluxe Machine"],
  ["Small Hours", "The Quiet Hours"],
  ["Weather Vane", "North Atlas"],
]

function Queue() {
  return (
    <ul className={styles.list}>
      {queue.map(([title, artist], index) => (
        <li key={title}>
          <div>
            {title}
            <small>{artist}</small>
          </div>
          <small>{index + 1}</small>
        </li>
      ))}
    </ul>
  )
}

export function DrawerOpenChange() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<string>()
  const api = useDrawer({
    onOpenChange(details) {
      setOpen(details.open)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <Trigger api={api} />
      <Sheet api={api} />
      <Logs>
        <Log label="open" value={String(open)} />
        <Log label="reason" value={show(reason)} />
      </Logs>
    </Stack>
  )
}

export function DrawerControlled() {
  const [open, setOpen] = useState(false)
  const api = useDrawer({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack>
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setOpen(true)}>Open from outside</Ghost>
      </Row>
      <Sheet api={api} />
      <Log label="open" value={String(open)} />
    </Stack>
  )
}

const directions: drawer.SwipeDirection[] = ["down", "up", "start", "end"]

export function DrawerSwipeDirection() {
  const [direction, setDirection] = useState<drawer.SwipeDirection>("end")
  return (
    <Stack>
      <Row>
        {directions.map((item) => (
          <Ghost
            key={item}
            aria-pressed={direction === item}
            onClick={() => setDirection(item)}
          >
            {item}
          </Ghost>
        ))}
      </Row>
      {/* Remount so the sheet starts closed on its new edge */}
      <DirectionalDrawer key={direction} direction={direction} />
      <Log label="swipeDirection" value={direction} />
    </Stack>
  )
}

function DirectionalDrawer(props: { direction: drawer.SwipeDirection }) {
  const api = useDrawer({ swipeDirection: props.direction })
  return (
    <>
      <Trigger api={api} label="Open drawer" />
      <Sheet api={api} description="Swipe it toward its edge to close." />
    </>
  )
}

export function DrawerNonModal() {
  const [count, setCount] = useState(0)
  const api = useDrawer({ modal: false })
  return (
    <Stack>
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setCount((n) => n + 1)}>Click behind</Ghost>
      </Row>
      <Sheet api={api} description="The page behind stays interactive." />
      <Log label="clicks behind" value={count} />
    </Stack>
  )
}

export function DrawerEscape() {
  const api = useDrawer({
    dismissable: ({ reason }) => reason !== "escape-key",
  })
  return (
    <Stack>
      <Trigger api={api} />
      <Sheet
        api={api}
        description="Esc won't close this one. Drag it down or use the close button."
      />
      <Log label="dismissable" value="reason !== escape-key" />
    </Stack>
  )
}

export function DrawerSnapPoints() {
  const [snapPoint, setSnapPoint] = useState<drawer.SnapPoint | null>(0.5)
  const api = useDrawer({
    snapPoints: [0.3, 0.5, 1],
    defaultSnapPoint: 0.5,
    onSnapPointChange: (details) => setSnapPoint(details.snapPoint),
  })
  return (
    <Stack>
      <Trigger api={api} label="Up next" />
      <Sheet
        api={api}
        title="Up next"
        description="Drag up to see the whole queue."
      >
        <Queue />
      </Sheet>
      <Log label="snapPoint" value={show(snapPoint)} />
    </Stack>
  )
}

const points = [0.3, 0.5, 1]

export function DrawerControlledSnapPoint() {
  const [snapPoint, setSnapPoint] = useState<drawer.SnapPoint | null>(0.5)
  const api = useDrawer({
    snapPoints: points,
    snapPoint,
    onSnapPointChange: (details) => setSnapPoint(details.snapPoint),
  })
  return (
    <Stack>
      <Trigger api={api} label="Up next" />
      <Sheet api={api} title="Up next" description="Pick a size, or drag.">
        <Row>
          {points.map((point) => (
            <Ghost
              key={point}
              aria-pressed={snapPoint === point}
              onClick={() => setSnapPoint(point)}
            >
              {point * 100}%
            </Ghost>
          ))}
        </Row>
        <Queue />
      </Sheet>
      <Log label="snapPoint" value={show(snapPoint)} />
    </Stack>
  )
}

export function DrawerSequentialSnapPoints() {
  const [snapPoint, setSnapPoint] = useState<drawer.SnapPoint | null>(1)
  const api = useDrawer({
    snapPoints: [0.25, 0.5, 1],
    snapToSequentialPoints: true,
    onSnapPointChange: (details) => setSnapPoint(details.snapPoint),
  })
  return (
    <Stack>
      <Trigger api={api} label="Up next" />
      <Sheet
        api={api}
        title="Up next"
        description="A fast flick still stops at the next size."
      >
        <Queue />
      </Sheet>
      <Log label="snapPoint" value={show(snapPoint)} />
    </Stack>
  )
}

export function DrawerSwipeDismiss() {
  const api = useDrawer({ swipeVelocityThreshold: 800, closeThreshold: 0.3 })
  return (
    <Stack>
      <Trigger api={api} />
      <Sheet
        api={api}
        description="Flick it down fast, or drag it 30% of the way to close."
      />
      <Logs>
        <Log label="swipeVelocityThreshold" value="800" />
        <Log label="closeThreshold" value="0.3" />
      </Logs>
    </Stack>
  )
}

const messages = Array.from({ length: 30 }, (_, index) => [
  `Message ${index + 1}`,
  index % 3 === 0 ? "Grace Hopper" : index % 3 === 1 ? "Alan Turing" : "Ada",
])

export function DrawerDragOnScroll() {
  const [preventDragOnScroll, setPreventDragOnScroll] = useState(true)
  const api = useDrawer({ preventDragOnScroll })
  return (
    <Stack>
      <Row>
        <Trigger api={api} label="Inbox" />
        <Ghost
          aria-pressed={preventDragOnScroll}
          onClick={() => setPreventDragOnScroll((value) => !value)}
        >
          preventDragOnScroll
        </Ghost>
      </Row>
      <Sheet
        api={api}
        title="Inbox"
        description={
          preventDragOnScroll
            ? "Scroll down, then drag the list: it scrolls back up."
            : "Scroll down, then drag the list: the sheet moves."
        }
      >
        <ul className={styles.list} data-scroll="">
          {messages.map(([subject, from]) => (
            <li key={subject}>
              <div>
                {subject}
                <small>{from}</small>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.footer}>
          <button
            className={styles.button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Mark all as read
          </button>
        </div>
      </Sheet>
      <Log label="preventDragOnScroll" value={String(preventDragOnScroll)} />
    </Stack>
  )
}

export function DrawerContentDraggable() {
  const api = useDrawer()
  return (
    <Stack>
      <Trigger api={api} />
      <Sheet
        api={api}
        draggable={false}
        description="Only the grabber at the top drags this sheet."
      >
        <div className={styles.handleOnly}>Dragging here does nothing</div>
      </Sheet>
    </Stack>
  )
}

export function DrawerSwipeArea() {
  const api = useDrawer()
  return (
    <Stack>
      <div className={styles.swipeStage}>
        <p className={styles.description}>Your page</p>
        <div className={styles.swipeArea} {...api.getSwipeAreaProps()}>
          <LuChevronUp aria-hidden />
          Swipe up from here
        </div>
      </div>
      <Sheet api={api} description="Opened by swiping up on the strip." />
    </Stack>
  )
}

const orders = [
  { id: "1042", item: "Desk lamp", status: "Out for delivery" },
  { id: "1043", item: "Bookshelf", status: "Packed" },
  { id: "1044", item: "Reading chair", status: "Ordered" },
]

export function DrawerMultipleTriggers() {
  const api = useDrawer()
  const order = orders.find((item) => item.id === api.triggerValue)
  return (
    <Stack>
      <ul className={styles.list} data-variant="card">
        {orders.map((item) => (
          <li key={item.id}>
            <div>
              {item.item}
              <small>Order #{item.id}</small>
            </div>
            <button
              className={styles.button}
              data-size="sm"
              aria-label={`Track ${item.item}`}
              {...api.getTriggerProps({ value: item.id })}
            >
              Track
            </button>
          </li>
        ))}
      </ul>
      <Sheet
        api={api}
        title={order?.item ?? "Order"}
        description={`Order #${order?.id ?? ""}`}
      >
        <ul className={styles.list}>
          <li>
            Status
            <small>{order?.status}</small>
          </li>
        </ul>
      </Sheet>
      <Log label="triggerValue" value={show(api.triggerValue)} />
    </Stack>
  )
}

export function DrawerNested() {
  const parent = useDrawer()
  const child = useDrawer()
  const [email, setEmail] = useState(true)
  return (
    <Stack>
      <Trigger api={parent} label="Settings" />
      <Sheet api={parent} title="Settings" description="Your account.">
        <ul className={styles.list}>
          <li>
            <div>
              Account
              <small>ada@example.com</small>
            </div>
          </li>
          <li>
            <div>
              Language
              <small>English</small>
            </div>
          </li>
          <li>
            <div>
              Privacy
              <small>Profile visible to your team</small>
            </div>
          </li>
          <li>
            <div>
              Notifications
              <small>{email ? "Email on" : "Email off"}</small>
            </div>
            <button
              className={styles.button}
              data-size="sm"
              {...child.getTriggerProps()}
            >
              Edit
            </button>
          </li>
        </ul>
      </Sheet>
      <Sheet
        api={child}
        title="Notifications"
        description="Swipe down to go back to Settings."
      >
        <label className={styles.field} data-inline>
          <input
            type="checkbox"
            checked={email}
            onChange={(event) => setEmail(event.currentTarget.checked)}
          />
          Email me about comments
        </label>
        <div className={styles.footer}>
          <button
            className={styles.button}
            data-variant="solid"
            onClick={() => child.setOpen(false)}
          >
            Done
          </button>
        </div>
      </Sheet>
      <Logs>
        <Log
          label="parent nestedDrawerOpen"
          value={String(parent.getContentState().nestedDrawerOpen)}
        />
        <Log
          label="child nested"
          value={String(child.getContentState().nested)}
        />
      </Logs>
    </Stack>
  )
}

const stack = drawer.createStack()

export function DrawerStack() {
  const containerRef = useRef<HTMLDivElement>(null)
  // Not modal, so only this demo is covered, not the docs page
  const api = useDrawer({ stack, modal: false, dismissable: true })
  const snapshot = useSyncExternalStore(
    stack.subscribe,
    stack.getSnapshot,
    stack.getSnapshot,
  )
  const stackApi = drawer.connectStack(snapshot, normalizeProps)
  return (
    <div className={styles.sandbox} ref={containerRef}>
      <div
        className={styles.indentBackground}
        {...stackApi.getIndentBackgroundProps()}
      />
      <div className={styles.indent} {...stackApi.getIndentProps()}>
        <div className={styles.toolbar}>
          <div className={styles.header}>
            <span className={styles.title}>Inbox</span>
            <p className={styles.description}>3 unread</p>
          </div>
          <Trigger api={api} label="Compose" />
        </div>
        <ul className={styles.list}>
          {messages.slice(0, 5).map(([subject, from]) => (
            <li key={subject}>
              <div>
                {subject}
                <small>{from}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Sheet
        api={api}
        container={containerRef}
        title="New message"
        description="The inbox steps back while you write."
      >
        <div className={styles.fields}>
          <label className={styles.field}>
            <span className={styles.label}>To</span>
            <input className={styles.input} defaultValue="grace@example.com" />
          </label>
        </div>
        <div className={styles.footer}>
          <button className={styles.button} onClick={() => api.setOpen(false)}>
            Discard
          </button>
          <button
            className={styles.button}
            data-variant="solid"
            onClick={() => api.setOpen(false)}
          >
            Send
          </button>
        </div>
      </Sheet>
    </div>
  )
}

export function DrawerReadState() {
  const api = useDrawer({ snapPoints: [0.5, 1], defaultSnapPoint: 0.5 })
  const size = api.getContentSize()
  return (
    <Stack>
      <Trigger api={api} label="Up next" />
      <Sheet api={api} title="Up next" description="Drag to change the size.">
        <Queue />
      </Sheet>
      <Logs>
        <Log
          label="getOpenPercentage()"
          value={api.getOpenPercentage().toFixed(2)}
        />
        <Log label="getSnapPointIndex()" value={api.getSnapPointIndex()} />
        <Log
          label="getContentSize()"
          value={size == null ? "—" : `${Math.round(size)}px`}
        />
      </Logs>
    </Stack>
  )
}
