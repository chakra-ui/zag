import { normalizeProps, useMachine } from "@zag-js/react"
import * as tour from "@zag-js/tour"
import { useId, useRef, useState } from "react"
import {
  LuCalendar,
  LuCircleHelp,
  LuCrop,
  LuDownload,
  LuHash,
  LuImage,
  LuListMusic,
  LuMinus,
  LuMusic,
  LuPaperclip,
  LuPause,
  LuPlay,
  LuPlus,
  LuSendHorizontal,
  LuSkipBack,
  LuSkipForward,
  LuSlidersHorizontal,
  LuVolume2,
  LuWandSparkles,
  LuX,
} from "react-icons/lu"
import styles from "../../styles/machines/tour.module.css"
import { Button, Log, Logs, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

/** Finds targets inside this demo's app, since a page holds several */
export function useTargets() {
  const ref = useRef<HTMLDivElement>(null)
  const target = (name: string) => () =>
    ref.current?.querySelector<HTMLElement>(`[data-demo-target="${name}"]`) ??
    null
  return { ref, target }
}

type Target = ReturnType<typeof useTargets>["target"]

/** A tighter spotlight than the default, to suit the small apps */
export const spotlight = {
  spotlightOffset: { x: 4, y: 4 },
  spotlightRadius: 6,
}

function useTour(props: Partial<tour.Props> = {}) {
  const service = useMachine(tour.machine, {
    id: useId(),
    ...spotlight,
    ...props,
  })
  return tour.connect(service, normalizeProps)
}

const nav: tour.StepAction[] = [
  { label: "Back", action: "previous" },
  { label: "Next", action: "next" },
]

const finish: tour.StepAction[] = [
  { label: "Back", action: "previous" },
  { label: "Finish", action: "dismiss" },
]

interface AppProps {
  api: tour.Api
  appRef: React.RefObject<HTMLDivElement | null>
  progress?: React.ReactNode
  /** Logs and outside controls, in a strip under the app */
  footer?: React.ReactNode
}

/** The app fills the demo. The tour renders inside it, so it dims and positions against the app */
function Frame(props: AppProps & { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.Demo}>
      <div className={styles.App} ref={props.appRef} aria-label={props.label}>
        <div className={styles.Inner}>{props.children}</div>
        <TourLayer api={props.api} progress={props.progress} />
      </div>
      <div className={styles.Footer}>
        <p className={styles.Hint} hidden={props.api.open}>
          <LuCircleHelp aria-hidden />
          Click &quot;Take the tour&quot; to start
        </p>
        {props.footer}
      </div>
    </div>
  )
}

function TourLayer(props: { api: tour.Api; progress?: React.ReactNode }) {
  const { api } = props
  const step = api.step
  if (!step || !api.open) return null
  return (
    <>
      {step.backdrop && (
        <div className={styles.Backdrop} {...api.getBackdropProps()} />
      )}
      <div className={styles.Spotlight} {...api.getSpotlightProps()} />
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          {step.arrow && (
            <div className={styles.Arrow} {...api.getArrowProps()}>
              <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
            </div>
          )}
          <div className={styles.ContentHeader}>
            {props.progress ?? (
              <span
                className={styles.ProgressText}
                {...api.getProgressTextProps()}
              >
                {api.getProgressText()}
              </span>
            )}
            <button
              className={styles.CloseTrigger}
              {...api.getCloseTriggerProps()}
            >
              <LuX />
            </button>
          </div>
          <p className={styles.Title} {...api.getTitleProps()}>
            {step.title}
          </p>
          <p className={styles.Description} {...api.getDescriptionProps()}>
            {step.description}
          </p>
          {step.actions && (
            <div className={styles.Actions}>
              {step.actions.map((action) => (
                <button
                  key={action.label}
                  className={styles.ActionTrigger}
                  {...api.getActionTriggerProps({ action })}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

/** Where the app offers its tour, like a help button in its header */
function TourButton(props: { api: tour.Api }) {
  return (
    <button
      type="button"
      className={styles.TourButton}
      aria-label="Take the tour"
      onClick={() => props.api.start()}
    >
      <LuCircleHelp aria-hidden />
      <span>Take the tour</span>
    </button>
  )
}

/* -----------------------------------------------------------------------------
 * Music player
 * -----------------------------------------------------------------------------*/

export function MusicPlayer(props: AppProps) {
  const [playing, setPlaying] = useState(false)
  return (
    <Frame {...props} label="Music player">
      <div className={styles.AppHeader}>
        <strong>Now playing</strong>
        <TourButton api={props.api} />
      </div>
      <div className={styles.NowPlaying}>
        <div className={styles.Art} data-demo-target="art">
          <LuMusic aria-hidden />
        </div>
        <div className={styles.PlayerMain}>
          <div className={styles.TrackInfo}>
            <strong>Midnight Drive</strong>
            <span>The Neon Hours</span>
          </div>
          <div className={styles.Scrubber} data-demo-target="progress">
            <span>1:12</span>
            <div className={styles.Track}>
              <div className={styles.Fill} />
            </div>
            <span>3:40</span>
          </div>
        </div>
      </div>
      <div className={styles.Transport}>
        <div className={styles.Volume} data-demo-target="volume">
          <LuVolume2 aria-hidden />
          <div className={styles.Track}>
            <div className={styles.Fill} />
          </div>
        </div>
        <div className={styles.TransportButtons}>
          <button
            type="button"
            className={styles.IconButton}
            aria-label="Previous"
          >
            <LuSkipBack />
          </button>
          <button
            type="button"
            className={styles.Play}
            aria-label={playing ? "Pause" : "Play"}
            data-demo-target="play"
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? <LuPause /> : <LuPlay />}
          </button>
          <button type="button" className={styles.IconButton} aria-label="Next">
            <LuSkipForward />
          </button>
        </div>
        <button
          type="button"
          className={styles.IconButton}
          aria-label="Queue"
          data-demo-target="queue"
        >
          <LuListMusic />
        </button>
      </div>
    </Frame>
  )
}

/** The full onboarding tour, used by the showcase */
export const onboardingSteps = (target: Target): tour.StepDetails[] => [
  {
    id: "welcome",
    type: "dialog",
    title: "Welcome to the new player",
    description: "Here's what changed. It takes under a minute.",
    actions: [
      { label: "Skip", action: "skip" },
      { label: "Start tour", action: "next" },
    ],
  },
  {
    id: "art",
    target: target("art"),
    placement: "right-start",
    title: "Now playing",
    description: "Click the cover to open the album.",
    actions: nav,
  },
  {
    id: "play",
    target: target("play"),
    placement: "top",
    title: "Play and pause",
    description: "You can also press Space anywhere in the app.",
    actions: nav,
  },
  {
    id: "progress",
    target: target("progress"),
    placement: "top",
    title: "Jump around",
    description: "Drag along the bar to skip to any part of the track.",
    actions: nav,
  },
  {
    id: "volume",
    target: target("volume"),
    placement: "top-start",
    title: "Volume",
    description: "Scroll over the bar for finer steps.",
    actions: nav,
  },
  {
    id: "queue",
    target: target("queue"),
    placement: "top-end",
    title: "Up next",
    description: "Reorder what plays next from the queue.",
    actions: finish,
  },
]

/* -----------------------------------------------------------------------------
 * Kanban board
 * -----------------------------------------------------------------------------*/

const initialColumns = {
  todo: ["Write release notes", "Plan Q3 roadmap", "Audit onboarding emails"],
  doing: ["Update pricing page", "Migrate billing API"],
  done: ["Fix login redirect", "Ship dark mode"],
}

function Kanban(
  props: AppProps & {
    columns?: typeof initialColumns
    onAddCard?: VoidFunction
  },
) {
  const columns = props.columns ?? initialColumns
  const titles = { todo: "To do", doing: "In progress", done: "Done" }
  return (
    <Frame {...props} label="Board">
      <div className={styles.AppHeader}>
        <strong>Sprint 12</strong>
        <div className={styles.HeaderActions}>
          <TourButton api={props.api} />
          <button
            type="button"
            className={styles.Primary}
            data-demo-target="add-card"
            onClick={props.onAddCard}
          >
            <LuPlus aria-hidden />
            Add card
          </button>
        </div>
      </div>
      <div className={styles.Board}>
        {(["todo", "doing", "done"] as const).map((key) => (
          <section key={key} className={styles.Column}>
            <p className={styles.ColumnTitle} data-demo-target={key}>
              {titles[key]} <span>{columns[key].length}</span>
            </p>
            {columns[key].map((card) => (
              <div
                key={card}
                className={styles.Card}
                data-demo-target={card === "New card" ? "new-card" : undefined}
              >
                {card}
              </div>
            ))}
          </section>
        ))}
      </div>
    </Frame>
  )
}

/* -----------------------------------------------------------------------------
 * Chat
 * -----------------------------------------------------------------------------*/

const initialMessages = [
  { author: "Ada", text: "Draft of the launch post is up." },
  { author: "Sam", text: "Looks great, one comment on the intro." },
  { author: "Ada", text: "Fixed. Scheduling it for Tuesday at 9." },
]

function Chat(props: AppProps & { messages?: typeof initialMessages }) {
  const messages = props.messages ?? initialMessages
  return (
    <Frame {...props} label="Chat">
      <div className={styles.ChatHeader} data-demo-target="channel">
        <LuHash aria-hidden />
        <strong>launch</strong>
        <span>4 members</span>
        <TourButton api={props.api} />
      </div>
      <div className={styles.Messages}>
        {messages.map((message, index) => (
          <p key={index} className={styles.Message}>
            <strong>{message.author}</strong> {message.text}
          </p>
        ))}
      </div>
      <div className={styles.Composer}>
        <button
          type="button"
          className={styles.IconButton}
          aria-label="Attach a file"
          data-demo-target="attach"
        >
          <LuPaperclip />
        </button>
        <input
          className={styles.Input}
          placeholder="Message #launch"
          aria-label="Message"
          data-demo-target="composer"
        />
        <button
          type="button"
          className={styles.IconButton}
          aria-label="Send"
          data-demo-target="send"
        >
          <LuSendHorizontal />
        </button>
      </div>
    </Frame>
  )
}

/* -----------------------------------------------------------------------------
 * Photo editor
 * -----------------------------------------------------------------------------*/

function PhotoEditor(
  props: AppProps & {
    panelOpen?: boolean
    enhance?: "idle" | "running" | "done"
  },
) {
  return (
    <Frame {...props} label="Photo editor">
      <div className={styles.AppHeader}>
        <strong>beach.jpg</strong>
        <div className={styles.HeaderActions}>
          <TourButton api={props.api} />
          <button
            type="button"
            className={styles.Primary}
            data-demo-target="export"
          >
            <LuDownload aria-hidden />
            Export
          </button>
        </div>
      </div>
      <div className={styles.Editor}>
        <div className={styles.Rail}>
          <button
            type="button"
            className={styles.IconButton}
            aria-label="Crop"
            data-demo-target="crop"
          >
            <LuCrop />
          </button>
          <button
            type="button"
            className={styles.IconButton}
            aria-label="Adjust"
            aria-expanded={props.panelOpen}
            data-demo-target="adjust"
          >
            <LuSlidersHorizontal />
          </button>
          <button
            type="button"
            className={styles.IconButton}
            aria-label="Auto enhance"
            data-demo-target="enhance"
          >
            <LuWandSparkles />
          </button>
        </div>
        <div className={styles.Canvas}>
          <LuImage aria-hidden />
          {props.enhance === "running" && (
            <span className={styles.Badge}>Enhancing…</span>
          )}
          {props.enhance === "done" && (
            <span className={styles.Badge} data-demo-target="enhanced">
              Enhanced
            </span>
          )}
          <div className={styles.Zoom} data-demo-target="zoom">
            <button
              type="button"
              className={styles.IconButton}
              aria-label="Zoom out"
            >
              <LuMinus />
            </button>
            <span>100%</span>
            <button
              type="button"
              className={styles.IconButton}
              aria-label="Zoom in"
            >
              <LuPlus />
            </button>
          </div>
        </div>
        {props.panelOpen && (
          <div className={styles.Panel} data-demo-target="adjust-panel">
            <p className={styles.ColumnTitle}>Adjust</p>
            <label>
              Brightness
              <span className={styles.Track}>
                <span className={styles.Fill} />
              </span>
            </label>
            <label>
              Contrast
              <span className={styles.Track}>
                <span className={styles.Fill} />
              </span>
            </label>
          </div>
        )}
      </div>
    </Frame>
  )
}

/* -----------------------------------------------------------------------------
 * Dashboard
 * -----------------------------------------------------------------------------*/

const bars = [40, 65, 50, 80, 60, 90, 75]

function Dashboard(props: AppProps) {
  return (
    <Frame {...props} label="Dashboard">
      <div className={styles.AppHeader}>
        <strong>Overview</strong>
        <div className={styles.HeaderActions}>
          <TourButton api={props.api} />
          <button
            type="button"
            className={styles.Secondary}
            data-demo-target="range"
          >
            <LuCalendar aria-hidden />
            Last 7 days
          </button>
        </div>
      </div>
      <div className={styles.Chart} aria-hidden>
        {bars.map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className={styles.Stats}>
        <div className={styles.Stat} data-demo-target="revenue">
          <span>Revenue</span>
          <strong>$12,480</strong>
        </div>
        <div className={styles.Stat} data-demo-target="visitors">
          <span>Visitors</span>
          <strong>3,214</strong>
        </div>
      </div>
    </Frame>
  )
}

const dashboardSteps = (target: Target): tour.StepDetails[] => [
  {
    id: "range",
    target: target("range"),
    placement: "bottom-end",
    title: "Pick a date range",
    description: "Every number on the page follows this range.",
    actions: [{ label: "Next", action: "next" }],
  },
  {
    id: "revenue",
    target: target("revenue"),
    placement: "top-start",
    title: "Revenue",
    description: "Paid orders in the range, after refunds.",
    actions: nav,
  },
  {
    id: "visitors",
    target: target("visitors"),
    placement: "top-end",
    title: "Visitors",
    description: "People who opened at least one page.",
    actions: finish,
  },
]

/* -----------------------------------------------------------------------------
 * Settings form
 * -----------------------------------------------------------------------------*/

function SettingsForm(props: AppProps & { onSave?: VoidFunction }) {
  const [updates, setUpdates] = useState(true)
  return (
    <Frame {...props} label="Profile settings">
      <div className={styles.AppHeader}>
        <strong>Profile</strong>
        <TourButton api={props.api} />
      </div>
      <form
        className={styles.Form}
        onSubmit={(event) => {
          event.preventDefault()
          props.onSave?.()
        }}
      >
        <label className={styles.Field} data-demo-target="name">
          Display name
          <input className={styles.Input} defaultValue="Jamie Diaz" />
        </label>
        <label className={styles.Field}>
          Email
          <input className={styles.Input} defaultValue="jamie@acme.com" />
        </label>
        <div className={styles.SwitchRow} data-demo-target="updates">
          <span>Email me about product updates</span>
          <button
            type="button"
            role="switch"
            aria-checked={updates}
            aria-label="Email me about product updates"
            className={styles.Switch}
            onClick={() => setUpdates((value) => !value)}
          />
        </div>
        <div className={styles.FormFooter}>
          <button
            type="submit"
            className={styles.Primary}
            data-demo-target="save"
          >
            Save changes
          </button>
        </div>
      </form>
    </Frame>
  )
}

const settingsSteps = (target: Target): tour.StepDetails[] => [
  {
    id: "name",
    target: target("name"),
    placement: "bottom-start",
    title: "Your name",
    description: "This is how teammates see you in comments.",
    actions: [{ label: "Next", action: "next" }],
  },
  {
    id: "updates",
    target: target("updates"),
    placement: "top-end",
    title: "Stay in the loop",
    description: "Turn this off to only get account emails.",
    actions: nav,
  },
  {
    id: "save",
    target: target("save"),
    placement: "top-end",
    title: "Save when you're done",
    description: "Changes apply right away for everyone.",
    actions: finish,
  },
]

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function TourStepTypes() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: [
      {
        id: "welcome",
        type: "dialog",
        title: "Welcome to your board",
        description: "Cards move left to right as work gets done.",
        actions: [{ label: "Next", action: "next" }],
      },
      {
        id: "add-card",
        type: "tooltip",
        target: target("add-card"),
        placement: "bottom-end",
        title: "Add a card",
        description: "New cards land in To do.",
        actions: nav,
      },
      {
        id: "tip",
        type: "floating",
        placement: "bottom-end",
        title: "Tip",
        description: "Drag a card to another column to change its status.",
        actions: [
          { label: "Back", action: "previous" },
          { label: "Done", action: "dismiss" },
        ],
      },
    ],
  })
  return (
    <Kanban
      api={api}
      appRef={ref}
      footer={
        <>
          <Log label="type" value={api.open ? show(api.step?.type) : "—"} />
        </>
      }
    />
  )
}

export function TourActions() {
  const { ref, target } = useTargets()
  const [messages, setMessages] = useState(initialMessages)
  const api = useTour({
    steps: [
      {
        id: "welcome",
        type: "dialog",
        title: "Welcome to #launch",
        description: "Want a quick look around before you start?",
        actions: [
          { label: "Skip", action: "skip" },
          { label: "Start tour", action: "next" },
        ],
      },
      {
        id: "composer",
        target: target("composer"),
        placement: "top",
        title: "Say hello",
        description: "Everyone in the channel sees your messages.",
        actions: [
          { label: "Back", action: "previous" },
          {
            label: "Send a wave",
            action({ dismiss }) {
              dismiss()
              setMessages((prev) => [
                ...prev,
                { author: "You", text: "Hi all!" },
              ])
            },
          },
        ],
      },
    ],
  })
  return <Chat api={api} appRef={ref} messages={messages} />
}

export function TourPlacement() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: [
      {
        id: "crop",
        target: target("crop"),
        placement: "right-start",
        title: "right-start",
        description: "Crop and straighten the photo.",
        actions: [{ label: "Next", action: "next" }],
      },
      {
        id: "export",
        target: target("export"),
        placement: "bottom-end",
        title: "bottom-end",
        description: "Save a copy as JPG or PNG.",
        actions: nav,
      },
      {
        id: "zoom",
        target: target("zoom"),
        placement: "top",
        positioning: { offset: { mainAxis: 16 } },
        title: "top, 16px away",
        description: "Zoom in to check the details.",
        actions: finish,
      },
    ],
  })
  return (
    <PhotoEditor
      api={api}
      appRef={ref}
      footer={
        <Log
          label="placement"
          value={api.open ? show(api.getPositionerState().placement) : "—"}
        />
      }
    />
  )
}

export function TourHideArrow() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: dashboardSteps(target).map((step) => ({ ...step, arrow: false })),
  })
  return <Dashboard api={api} appRef={ref} />
}

export function TourHideBackdrop() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: settingsSteps(target).map((step) => ({ ...step, backdrop: false })),
  })
  return <SettingsForm api={api} appRef={ref} />
}

export function TourProgress() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: onboardingSteps(target)
      .slice(2)
      .map((step, index) =>
        index === 0
          ? { ...step, actions: [{ label: "Next", action: "next" }] }
          : step,
      ),
    translations: {
      progressText: ({ current, total }) => `Step ${current + 1} of ${total}`,
    },
  })
  return (
    <MusicPlayer
      api={api}
      appRef={ref}
      progress={
        <div className={styles.ProgressHeader}>
          <div className={styles.Dots} aria-hidden>
            {Array.from({ length: api.totalSteps }, (_, index) => (
              <span
                key={index}
                className={styles.Dot}
                data-complete={index < api.stepIndex ? "" : undefined}
                data-current={index === api.stepIndex ? "" : undefined}
              />
            ))}
          </div>
          <span className={styles.ProgressText} {...api.getProgressTextProps()}>
            {api.getProgressText()}
          </span>
        </div>
      }
      footer={
        <>
          <Log
            label="getProgressPercent()"
            value={api.open ? api.getProgressPercent() : "—"}
          />
        </>
      }
    />
  )
}

export function TourLifecycle() {
  const { ref, target } = useTargets()
  const [details, setDetails] = useState<tour.StepChangeDetails | null>(null)
  const api = useTour({
    steps: dashboardSteps(target),
    onStepChange: setDetails,
  })
  return (
    <Dashboard
      api={api}
      appRef={ref}
      footer={
        <>
          <Logs>
            <Log label="stepId" value={show(details?.stepId)} />
            <Log label="stepIndex" value={show(details?.stepIndex)} />
            <Log label="totalSteps" value={show(details?.totalSteps)} />
            <Log label="progress" value={show(details?.progress)} />
            <Log label="complete" value={show(details?.complete)} />
          </Logs>
        </>
      }
    />
  )
}

export function TourStatus() {
  const { ref, target } = useTargets()
  const [statuses, setStatuses] = useState<string[]>([])
  const api = useTour({
    steps: [
      {
        id: "welcome",
        type: "dialog",
        title: "Welcome to #launch",
        description: "Want a quick look around?",
        actions: [
          { label: "Skip", action: "skip" },
          { label: "Start tour", action: "next" },
        ],
      },
      {
        id: "attach",
        target: target("attach"),
        placement: "top-start",
        title: "Share files",
        description: "Attach images and docs up to 50 MB.",
        actions: nav,
      },
      {
        id: "send",
        target: target("send"),
        placement: "top-end",
        title: "Send",
        description: "Or press Enter in the message box.",
        actions: finish,
      },
    ],
    onStatusChange: (details) =>
      setStatuses((prev) =>
        details.status === "started"
          ? [details.status]
          : [...prev, `${details.status} at ${details.stepId}`],
      ),
  })
  return (
    <Chat
      api={api}
      appRef={ref}
      footer={
        <Log
          label="onStatusChange"
          value={statuses.length ? statuses.join(", ") : "—"}
        />
      }
    />
  )
}

export function TourProgrammatic() {
  const { ref, target } = useTargets()
  const api = useTour({
    steps: [
      {
        id: "todo",
        target: target("todo"),
        placement: "bottom",
        title: "To do",
        description: "Work nobody has started yet.",
        actions: [{ label: "Next", action: "next" }],
      },
      {
        id: "doing",
        target: target("doing"),
        placement: "bottom",
        title: "In progress",
        description: "Cards someone is working on.",
        actions: nav,
      },
      {
        id: "done",
        target: target("done"),
        placement: "bottom",
        title: "Done",
        description: "Shipped and closed.",
        actions: finish,
      },
    ],
    // Keep the tour open while you press the buttons below it
    dismissable: (details) => details.reason === "escape-key",
  })
  return (
    <Kanban
      api={api}
      appRef={ref}
      footer={
        <>
          <Log label="step" value={api.open ? show(api.step?.id) : "closed"} />
          <div className={styles.FooterControls}>
            <Button onClick={() => api.start("doing")}>start("doing")</Button>
            <Button onClick={() => api.setStep("done")}>setStep("done")</Button>
            <Button
              onClick={() =>
                api.updateStep("doing", {
                  description: "1 card is in progress.",
                })
              }
            >
              updateStep("doing")
            </Button>
          </div>
        </>
      }
    />
  )
}

export function TourEffects() {
  const { ref, target } = useTargets()
  const [panelOpen, setPanelOpen] = useState(false)
  const api = useTour({
    steps: [
      {
        id: "adjust",
        target: target("adjust"),
        placement: "right",
        title: "Adjust",
        description: "Fine-tune light and color.",
        actions: [{ label: "Next", action: "next" }],
      },
      {
        id: "adjust-panel",
        target: target("adjust-panel"),
        placement: "left-start",
        title: "Loading…",
        description: "",
        effect({ show, update }) {
          setPanelOpen(true)
          const timer = setTimeout(() => {
            update({
              title: "Your sliders",
              description: "Drag a slider, then compare with the original.",
            })
            show()
          }, 600)
          return () => {
            clearTimeout(timer)
            setPanelOpen(false)
          }
        },
        actions: finish,
      },
    ],
  })
  return (
    <PhotoEditor
      api={api}
      appRef={ref}
      panelOpen={panelOpen}
      footer={
        <>
          <Log label="panel" value={panelOpen ? "open" : "closed"} />
        </>
      }
    />
  )
}

export function TourWait() {
  const { ref, target } = useTargets()
  const [columns, setColumns] = useState(initialColumns)
  const api = useTour({
    steps: [
      {
        id: "add-card",
        target: target("add-card"),
        placement: "bottom-end",
        title: "Add your first card",
        description: "Press Got it, then click Add card.",
        actions: [{ label: "Got it", action: "next" }],
      },
      {
        id: "wait-for-card",
        type: "wait",
        title: "",
        description: "",
        effect({ next }) {
          const [promise, cancel] = tour.waitForElement(target("new-card"), {
            timeout: 60_000,
          })
          promise.then(next, () => {})
          return cancel
        },
      },
      {
        id: "new-card",
        target: target("new-card"),
        placement: "bottom-start",
        title: "Your card is ready",
        description: "Click it to add a description and due date.",
        actions: [{ label: "Finish", action: "dismiss" }],
      },
    ],
  })
  return (
    <Kanban
      api={api}
      appRef={ref}
      columns={columns}
      onAddCard={() =>
        setColumns((prev) =>
          prev.todo.includes("New card")
            ? prev
            : { ...prev, todo: ["New card", ...prev.todo] },
        )
      }
      footer={
        <>
          <Log
            label="step"
            value={api.step ? `${api.step.id}, open: ${api.open}` : "—"}
          />
        </>
      }
    />
  )
}

export function TourWaitValue() {
  const { ref, target } = useTargets()
  const composer = () =>
    ref.current?.querySelector<HTMLInputElement>(
      "[data-demo-target=composer]",
    ) ?? null
  const api = useTour({
    steps: [
      {
        id: "composer",
        target: target("composer"),
        placement: "top",
        title: "Say hello",
        description: "Press Try it, then type hello in the message box.",
        actions: [{ label: "Try it", action: "next" }],
      },
      {
        id: "wait-for-hello",
        type: "wait",
        title: "",
        description: "",
        effect({ next }) {
          const [promise, cancel] = tour.waitForElementValue(
            composer,
            "hello",
            {
              timeout: 60_000,
            },
          )
          promise.then(next, () => {})
          return cancel
        },
      },
      {
        id: "send",
        target: target("send"),
        placement: "top-end",
        title: "Now send it",
        description: "Press Enter or click the send button.",
        actions: [{ label: "Finish", action: "dismiss" }],
      },
    ],
  })
  return (
    <Chat
      api={api}
      appRef={ref}
      footer={
        <Log
          label="step"
          value={api.step ? `${api.step.id}, open: ${api.open}` : "—"}
        />
      }
    />
  )
}

export function TourWaitPromise() {
  const { ref, target } = useTargets()
  const [enhance, setEnhance] = useState<"idle" | "running" | "done">("idle")
  const runEnhance = () => {
    setEnhance("running")
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setEnhance("done")
        resolve()
      }, 1200)
    })
  }
  const api = useTour({
    steps: [
      {
        id: "enhance",
        target: target("enhance"),
        placement: "right-start",
        title: "Auto enhance",
        description: "Fix light and color in one click.",
        actions: [{ label: "Enhance", action: "next" }],
      },
      {
        id: "wait-for-enhance",
        type: "wait",
        title: "",
        description: "",
        effect({ next, dismiss }) {
          const controller = new AbortController()
          const [promise, cancel] = tour.waitForPromise(
            runEnhance(),
            controller,
            10_000,
          )
          promise.then(next, (error) => {
            if (error.name !== "AbortError") dismiss()
          })
          return cancel
        },
      },
      {
        id: "enhanced",
        target: target("enhanced"),
        placement: "bottom-start",
        title: "All done",
        description: "Compare with the original from the Adjust panel.",
        actions: [{ label: "Finish", action: "dismiss" }],
      },
    ],
  })
  return (
    <PhotoEditor
      api={api}
      appRef={ref}
      enhance={enhance}
      footer={
        <Log
          label="step"
          value={api.step ? `${api.step.id}, open: ${api.open}` : "—"}
        />
      }
    />
  )
}

export function TourDismissBehavior() {
  const { ref, target } = useTargets()
  const [reason, setReason] = useState<string>()
  const api = useTour({
    steps: dashboardSteps(target),
    dismissable(details) {
      setReason(details.reason)
      return details.reason === "escape-key"
    },
  })
  return (
    <Dashboard
      api={api}
      appRef={ref}
      footer={
        <>
          <Log label="dismissable reason" value={show(reason)} />
        </>
      }
    />
  )
}

export function TourPreventInteraction() {
  const { ref, target } = useTargets()
  const [preventInteraction, setPreventInteraction] = useState(true)
  const [saved, setSaved] = useState(0)
  const api = useTour({
    preventInteraction,
    steps: [
      {
        id: "save",
        target: target("save"),
        placement: "top-end",
        title: "Save when you're done",
        description: "Try clicking Save changes while this step is open.",
        actions: [{ label: "Done", action: "dismiss" }],
      },
    ],
  })
  return (
    <SettingsForm
      api={api}
      appRef={ref}
      onSave={() => setSaved((count) => count + 1)}
      footer={
        <>
          <Logs>
            <Log
              label="preventInteraction"
              value={String(preventInteraction)}
            />
            <Log label="saves" value={saved} />
          </Logs>
          <div className={styles.FooterControls}>
            <Button onClick={() => api.start()}>Start tour</Button>
            <Button
              aria-pressed={preventInteraction}
              onClick={() => setPreventInteraction((value) => !value)}
            >
              Prevent interaction
            </Button>
          </div>
        </>
      }
    />
  )
}

export const tourExamples = {
  TourStepTypes,
  TourActions,
  TourPlacement,
  TourHideArrow,
  TourHideBackdrop,
  TourProgress,
  TourLifecycle,
  TourStatus,
  TourProgrammatic,
  TourEffects,
  TourWait,
  TourWaitValue,
  TourWaitPromise,
  TourDismissBehavior,
  TourPreventInteraction,
}
