import { normalizeProps, useMachine } from "@zag-js/react"
import * as splitter from "@zag-js/splitter"
import {
  createLocalStorage,
  type WebValueStorage,
} from "@zag-js/dom-query/storage"
import { Fragment, useEffect, useId, useState } from "react"
import {
  LuArchive,
  LuInbox,
  LuPanelLeftClose,
  LuPanelLeftOpen,
  LuSend,
  LuTrash2,
} from "react-icons/lu"
import styles from "../../styles/machines/splitter.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

const pair = [{ id: "a" }, { id: "b" }]

function useSplitter(props: Partial<splitter.Props> = {}) {
  const service = useMachine(splitter.machine, {
    id: useId(),
    panels: pair,
    defaultSize: [50, 50],
    ...props,
  })
  return splitter.connect(service, normalizeProps)
}

const sizes = (value: number[]) => value.map((n) => Math.round(n)).join(" / ")

interface PaneProps {
  title: string
  hint?: string
}

function Pane(props: PaneProps) {
  return (
    <div className={styles.Pane}>
      <span className={styles.Title}>{props.title}</span>
      {props.hint && <span className={styles.Hint}>{props.hint}</span>}
    </div>
  )
}

interface SplitProps {
  api: splitter.Api
  panes?: React.ReactNode[]
  disabledHandles?: string[]
}

const defaultPanes = [
  <Pane key="files" title="Files" />,
  <Pane key="editor" title="Editor" />,
]

// Panels are "a", "b", "c"…; the handle between two is "a:b"
function Split(props: SplitProps) {
  const { api, panes = defaultPanes, disabledHandles = [] } = props
  const ids = panes.map((_, index) => String.fromCharCode(97 + index))
  return (
    <div className={styles.Frame} data-orientation={api.orientation}>
      <div className={styles.Root} {...api.getRootProps()}>
        {ids.map((id, index) => {
          const handleId: splitter.ResizeTriggerId = `${ids[index - 1]}:${id}`
          const disabled = disabledHandles.includes(handleId)
          return (
            <Fragment key={id}>
              {index > 0 && (
                <div
                  className={styles.ResizeTrigger}
                  {...api.getResizeTriggerProps({
                    id: handleId,
                    disabled,
                  })}
                >
                  <div
                    className={styles.ResizeTriggerIndicator}
                    {...api.getResizeTriggerIndicator({
                      id: handleId,
                      disabled,
                    })}
                  />
                </div>
              )}
              <div className={styles.Panel} {...api.getPanelProps({ id })}>
                {panes[index]}
              </div>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

export function SplitterDefaultSize() {
  const api = useSplitter({ defaultSize: [30, 70] })
  return <Split api={api} />
}

export function SplitterMultiplePanels() {
  const api = useSplitter({
    panels: [
      { id: "a", minSize: 15 },
      { id: "b", minSize: 25 },
      { id: "c", minSize: 25 },
    ],
    defaultSize: [20, 35, 45],
  })
  return (
    <Split
      api={api}
      panes={[
        <Pane key="a" title="Folders" />,
        <Pane key="b" title="Inbox" />,
        <Pane key="c" title="Message" />,
      ]}
    />
  )
}

export function SplitterControlled() {
  const [size, setSize] = useState([50, 50])
  const api = useSplitter({
    size,
    onResize(details) {
      setSize(details.size)
    },
  })
  return (
    <Stack>
      <Split
        api={api}
        panes={[
          <Pane key="a" title="Original" />,
          <Pane key="b" title="Preview" />,
        ]}
      />
      <Row>
        <Button onClick={() => setSize([100, 0])}>Original</Button>
        <Button onClick={() => setSize([50, 50])}>Split</Button>
        <Button onClick={() => setSize([0, 100])}>Preview</Button>
      </Row>
      <Log label="size" value={sizes(size)} />
    </Stack>
  )
}

export function SplitterResizeEvents() {
  const [resizing, setResizing] = useState("—")
  const [saved, setSaved] = useState("—")
  const api = useSplitter({
    defaultSize: [30, 70],
    onResize(details) {
      setResizing(`${sizes(details.size)} · ${details.reason}`)
    },
    onResizeEnd(details) {
      setSaved(`${sizes(details.size)} · ${details.reason}`)
    },
  })
  return (
    <Stack>
      <Split api={api} />
      <Log label="onResize" value={resizing} />
      <Log label="onResizeEnd" value={saved} />
    </Stack>
  )
}

export function SplitterVertical() {
  const api = useSplitter({ orientation: "vertical", defaultSize: [65, 35] })
  return (
    <Split
      api={api}
      panes={[
        <Pane key="a" title="Editor" />,
        <Pane key="b" title="Terminal" />,
      ]}
    />
  )
}

export function SplitterConstraints() {
  const api = useSplitter({
    defaultSize: [30, 70],
    panels: [
      { id: "a", minSize: 20, maxSize: 40 },
      { id: "b", minSize: 40 },
    ],
  })
  return (
    <Split
      api={api}
      panes={[
        <Pane key="a" title="Files" hint="20–40%" />,
        <Pane key="b" title="Editor" hint="40% min" />,
      ]}
    />
  )
}

export function SplitterPixelSize() {
  const api = useSplitter({
    defaultSize: [30, 70],
    panels: [{ id: "a", minSize: "120px", maxSize: "200px" }, { id: "b" }],
  })
  return (
    <Split
      api={api}
      panes={[
        <Pane key="a" title="Files" hint="120–200px" />,
        <Pane key="b" title="Editor" />,
      ]}
    />
  )
}

export function SplitterKeyboard() {
  const api = useSplitter({ keyboardResizeBy: 5, largeStep: 25 })
  return (
    <Stack>
      <Split api={api} />
      <span className={styles.Note}>
        Tab to the handle. ← → move 5%, Shift + ← → move 25%
      </span>
      <Log label="size" value={sizes(api.getSizes())} />
    </Stack>
  )
}

const mailbox = [
  { label: "Inbox", icon: <LuInbox /> },
  { label: "Sent", icon: <LuSend /> },
  { label: "Archive", icon: <LuArchive /> },
  { label: "Trash", icon: <LuTrash2 /> },
]

function NavPane(props: { api: splitter.Api }) {
  const { api } = props
  const collapsed = api.isPanelCollapsed("a")
  return (
    <nav className={styles.Nav}>
      {mailbox.map((item) => (
        <span key={item.label} className={styles.NavItem} title={item.label}>
          {item.icon}
          <span>{item.label}</span>
        </span>
      ))}
      <button
        type="button"
        className={styles.NavToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        onClick={() =>
          collapsed ? api.expandPanel("a") : api.collapsePanel("a")
        }
      >
        {collapsed ? <LuPanelLeftOpen /> : <LuPanelLeftClose />}
      </button>
    </nav>
  )
}

const collapsible = [
  { id: "a", collapsible: true, collapsedSize: 9, minSize: 25, maxSize: 40 },
  { id: "b", minSize: 50 },
]

const navPanes = (api: splitter.Api) => [
  <NavPane key="a" api={api} />,
  <Pane key="b" title="Content" />,
]

export function SplitterCollapsible() {
  const api = useSplitter({ panels: collapsible, defaultSize: [30, 70] })
  return (
    <Stack>
      <Split api={api} panes={navPanes(api)} />
      <Log label="collapsed" value={String(api.isPanelCollapsed("a"))} />
    </Stack>
  )
}

export function SplitterCollapseEvents() {
  const [event, setEvent] = useState("—")
  const api = useSplitter({
    panels: collapsible,
    defaultSize: [30, 70],
    onCollapse(details) {
      setEvent(`onCollapse ${show(details)}`)
    },
    onExpand(details) {
      setEvent(`onExpand ${show(details)}`)
    },
  })
  return (
    <Stack>
      <Split api={api} panes={navPanes(api)} />
      <Log label="last event" value={event} />
    </Stack>
  )
}

export function SplitterProgrammatic() {
  const api = useSplitter({ panels: collapsible, defaultSize: [30, 70] })
  const collapsed = api.isPanelCollapsed("a")
  return (
    <Stack>
      <Split api={api} panes={navPanes(api)} />
      <Row>
        <Button
          onClick={() =>
            collapsed ? api.expandPanel("a") : api.collapsePanel("a")
          }
        >
          {collapsed ? "Show nav" : "Hide nav"}
        </Button>
        <Button onClick={() => api.resizePanel("a", 40)}>Widen nav</Button>
        <Button onClick={() => api.resetSizes()}>Reset</Button>
      </Row>
      <Log label="size" value={sizes(api.getSizes())} />
    </Stack>
  )
}

export function SplitterDisabled() {
  const [locked, setLocked] = useState(false)
  const api = useSplitter({
    panels: [{ id: "a" }, { id: "b" }, { id: "c" }],
    defaultSize: [20, 35, 45],
    disabled: locked,
  })
  return (
    <Stack>
      <Split
        api={api}
        disabledHandles={["a:b"]}
        panes={[
          <Pane key="a" title="Pinned" hint="fixed handle" />,
          <Pane key="b" title="Inbox" />,
          <Pane key="c" title="Message" />,
        ]}
      />
      <Ghost aria-pressed={locked} onClick={() => setLocked((v) => !v)}>
        Lock layout
      </Ghost>
    </Stack>
  )
}

const savedLayout = createLocalStorage({
  key: "zag-splitter-layout",
  defaultValue: [30, 70],
})

function useSavedLayout(storage: WebValueStorage<number[]>) {
  const api = useSplitter({
    defaultSize: storage.getServerValue(),
    onResizeEnd(details) {
      storage.set(details.size)
    },
  })

  // Restore after mount so the server and client render the same default
  useEffect(() => {
    api.setSizes(storage.get())
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return api
}

export function SplitterPersistence() {
  const api = useSavedLayout(savedLayout)
  return (
    <Stack>
      <Split api={api} />
      <span className={styles.Note}>Resize, then reload the page</span>
    </Stack>
  )
}

export function SplitterRegistry() {
  const [registry] = useState(() => splitter.registry())

  const horizontalService = useMachine(splitter.machine, {
    id: useId(),
    panels: [{ id: "files" }, { id: "main" }],
    defaultSize: [30, 70],
    registry,
  })
  const horizontal = splitter.connect(horizontalService, normalizeProps)

  const verticalService = useMachine(splitter.machine, {
    id: useId(),
    orientation: "vertical",
    panels: [{ id: "editor" }, { id: "terminal" }],
    defaultSize: [65, 35],
    registry,
  })
  const vertical = splitter.connect(verticalService, normalizeProps)

  return (
    <div className={styles.Frame}>
      <div className={styles.Root} {...horizontal.getRootProps()}>
        <div
          className={styles.Panel}
          {...horizontal.getPanelProps({ id: "files" })}
        >
          <Pane title="Files" />
        </div>
        <div
          className={styles.ResizeTrigger}
          {...horizontal.getResizeTriggerProps({ id: "files:main" })}
        />
        <div
          className={styles.Panel}
          {...horizontal.getPanelProps({ id: "main" })}
        >
          <div className={styles.Root} {...vertical.getRootProps()}>
            <div
              className={styles.Panel}
              {...vertical.getPanelProps({ id: "editor" })}
            >
              <Pane title="Editor" />
            </div>
            <div
              className={styles.ResizeTrigger}
              {...vertical.getResizeTriggerProps({ id: "editor:terminal" })}
            />
            <div
              className={styles.Panel}
              {...vertical.getPanelProps({ id: "terminal" })}
            >
              <Pane title="Terminal" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const splitterExamples = {
  SplitterDefaultSize,
  SplitterMultiplePanels,
  SplitterControlled,
  SplitterResizeEvents,
  SplitterVertical,
  SplitterConstraints,
  SplitterPixelSize,
  SplitterKeyboard,
  SplitterCollapsible,
  SplitterCollapseEvents,
  SplitterProgrammatic,
  SplitterDisabled,
  SplitterPersistence,
  SplitterRegistry,
}
