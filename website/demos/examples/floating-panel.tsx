import * as floating from "@zag-js/floating-panel"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useRef, useState } from "react"
import { LuMaximize2, LuMinimize2, LuMinus, LuX } from "react-icons/lu"
import styles from "../../styles/machines/floating-panel.module.css"
import { Controls, Ghost, Log, Logs, Stack } from "./shared"

const placements = ["n", "e", "w", "s", "ne", "se", "sw", "nw"] as const

const point = (value: floating.Point) =>
  `${Math.round(value.x)}, ${Math.round(value.y)}`
const size = (value: floating.Size) =>
  `${Math.round(value.width)} × ${Math.round(value.height)}`

// Open beside the trigger, so the panel lands next to the demo
const besideTrigger: floating.Props["defaultPosition"] = ({ triggerRect }) =>
  triggerRect
    ? { x: triggerRect.right + 8, y: triggerRect.top }
    : { x: 0, y: 0 }

function usePanel(props: Partial<floating.Props> = {}) {
  const service = useMachine(floating.machine, {
    id: useId(),
    defaultPosition: besideTrigger,
    ...props,
  })
  return floating.connect(service, normalizeProps)
}

function Trigger(props: { api: floating.Api }) {
  return (
    <button className={styles.Trigger} {...props.api.getTriggerProps()}>
      Open panel
    </button>
  )
}

function Panel(props: {
  api: floating.Api
  title?: string
  children?: React.ReactNode
}) {
  const { api } = props
  if (!api.open) return null
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          <div {...api.getDragTriggerProps()}>
            <div className={styles.Header} {...api.getHeaderProps()}>
              <p className={styles.Title} {...api.getTitleProps()}>
                {props.title ?? "Inspector"}
              </p>
              <div className={styles.Control} {...api.getControlProps()}>
                <button {...api.getStageTriggerProps({ stage: "minimized" })}>
                  <LuMinus />
                </button>
                <button {...api.getStageTriggerProps({ stage: "maximized" })}>
                  <LuMaximize2 />
                </button>
                <button {...api.getStageTriggerProps({ stage: "default" })}>
                  <LuMinimize2 />
                </button>
                <button {...api.getCloseTriggerProps()}>
                  <LuX />
                </button>
              </div>
            </div>
          </div>
          <div className={styles.Body} {...api.getBodyProps()}>
            {props.children ?? (
              <dl>
                <dt>Size</dt>
                <dd>{size(api.size)}</dd>
                <dt>Position</dt>
                <dd>{point(api.position)}</dd>
              </dl>
            )}
          </div>
          {placements.map((placement) => (
            <div
              key={placement}
              className={styles.ResizeTrigger}
              {...api.getResizeTriggerProps({ placement })}
            />
          ))}
        </div>
      </div>
    </Portal>
  )
}

function Basic(props: {
  options: Partial<floating.Props>
  caption: string
  title?: string
  children?: React.ReactNode
}) {
  const api = usePanel(props.options)
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} title={props.title}>
        {props.children}
      </Panel>
      <Log label="props" value={props.caption} />
    </Stack>
  )
}

export function FloatingPanelSize() {
  return (
    <Basic
      options={{
        defaultSize: { width: 320, height: 200 },
        minSize: { width: 240, height: 160 },
        maxSize: { width: 480, height: 360 },
      }}
      caption="320 × 200, from 240 × 160 to 480 × 360"
    />
  )
}

export function FloatingPanelControlledSize() {
  const [value, setValue] = useState<floating.Size>({ width: 320, height: 200 })
  const api = usePanel({
    size: value,
    onSizeChange: (details) => setValue(details.size),
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} />
      <Log label="size" value={size(value)} />
      <Controls>
        <Ghost onClick={() => setValue({ width: 260, height: 180 })}>
          Small
        </Ghost>
        <Ghost onClick={() => setValue({ width: 420, height: 320 })}>
          Large
        </Ghost>
      </Controls>
    </Stack>
  )
}

export function FloatingPanelAspectRatio() {
  return (
    <Basic
      options={{ lockAspectRatio: true }}
      caption="lockAspectRatio"
      title="Preview"
    />
  )
}

export function FloatingPanelLocked() {
  const [draggable, setDraggable] = useState(false)
  const [resizable, setResizable] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const api = usePanel({ draggable, resizable, disabled })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} />
      <Controls>
        <Ghost aria-pressed={draggable} onClick={() => setDraggable((v) => !v)}>
          draggable
        </Ghost>
        <Ghost aria-pressed={resizable} onClick={() => setResizable((v) => !v)}>
          resizable
        </Ghost>
        <Ghost aria-pressed={disabled} onClick={() => setDisabled((v) => !v)}>
          disabled
        </Ghost>
      </Controls>
    </Stack>
  )
}

export function FloatingPanelOpenPosition() {
  return (
    <Basic
      options={{ defaultPosition: besideTrigger }}
      caption="8px right of the trigger"
    />
  )
}

export function FloatingPanelControlledPosition() {
  const [value, setValue] = useState<floating.Point>({ x: 40, y: 120 })
  const api = usePanel({
    position: value,
    onPositionChange: (details) => setValue(details.position),
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} />
      <Log label="position" value={point(value)} />
      <Controls>
        <Ghost onClick={() => setValue({ x: 40, y: 120 })}>Top left</Ghost>
        <Ghost
          onClick={() =>
            setValue({
              x: window.innerWidth - api.size.width - 40,
              y: 120,
            })
          }
        >
          Top right
        </Ghost>
      </Controls>
    </Stack>
  )
}

export function FloatingPanelGrid() {
  return <Basic options={{ gridSize: 16 }} caption="gridSize: 16" />
}

export function FloatingPanelBoundary() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [allowOverflow, setAllowOverflow] = useState(false)
  const api = usePanel({
    getBoundaryEl: () => canvasRef.current,
    // center in the canvas
    defaultPosition: undefined,
    defaultSize: { width: 240, height: 140 },
    allowOverflow,
  })
  return (
    <Stack align="center">
      <div ref={canvasRef} className={styles.Canvas}>
        <Trigger api={api} />
      </div>
      <Panel api={api} />
      <Controls>
        <Ghost
          aria-pressed={allowOverflow}
          onClick={() => setAllowOverflow((v) => !v)}
        >
          allowOverflow
        </Ghost>
      </Controls>
    </Stack>
  )
}

export function FloatingPanelStacking() {
  // open below the triggers, overlapping each other
  const layers = usePanel({
    defaultSize: { width: 240, height: 180 },
    defaultPosition: ({ triggerRect }) =>
      triggerRect
        ? { x: triggerRect.left - 120, y: triggerRect.bottom + 12 }
        : { x: 0, y: 0 },
  })
  const colors = usePanel({
    defaultSize: { width: 240, height: 180 },
    defaultPosition: ({ triggerRect }) =>
      triggerRect
        ? { x: triggerRect.left - 40, y: triggerRect.bottom + 60 }
        : { x: 0, y: 0 },
  })
  return (
    <Stack align="center">
      <div className={styles.Triggers}>
        <button className={styles.Trigger} {...layers.getTriggerProps()}>
          Layers
        </button>
        <button className={styles.Trigger} {...colors.getTriggerProps()}>
          Colors
        </button>
      </div>
      <Panel api={layers} title="Layers" />
      <Panel api={colors} title="Colors" />
    </Stack>
  )
}

export function FloatingPanelFocus() {
  const inputRef = useRef<HTMLInputElement>(null)
  const api = usePanel({ initialFocusEl: () => inputRef.current })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} title="Find">
        <input ref={inputRef} placeholder="Search layers" />
      </Panel>
      <Log label="props" value="initialFocusEl: the search input" />
    </Stack>
  )
}

export function FloatingPanelStrategy() {
  return (
    <Basic options={{ strategy: "absolute" }} caption='strategy: "absolute"'>
      <p>Scroll the page. The panel scrolls with it.</p>
    </Basic>
  )
}

export function FloatingPanelPersist() {
  return (
    <Basic options={{ persistRect: true }} caption="persistRect">
      <p>Move or resize the panel, close it, then open it again.</p>
    </Basic>
  )
}

export function FloatingPanelControlledOpen() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<string>()
  const [closeOnEscape, setCloseOnEscape] = useState(true)
  const api = usePanel({
    open,
    closeOnEscape,
    onOpenChange(details) {
      setOpen(details.open)
      setReason(details.reason)
    },
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} />
      <Logs>
        <Log label="open" value={String(open)} />
        <Log label="reason" value={reason ?? "—"} />
      </Logs>
      <Controls>
        <Ghost onClick={() => setOpen(false)}>Close</Ghost>
        <Ghost
          aria-pressed={closeOnEscape}
          onClick={() => setCloseOnEscape((v) => !v)}
        >
          closeOnEscape
        </Ghost>
      </Controls>
    </Stack>
  )
}

export function FloatingPanelCallbacks() {
  const [position, setPosition] = useState("—")
  const [sizeEnd, setSizeEnd] = useState("—")
  const [reason, setReason] = useState<string>()
  const [stage, setStage] = useState("default")
  const api = usePanel({
    onPositionChangeEnd(details) {
      setPosition(point(details.position))
      setReason(details.reason)
    },
    onSizeChangeEnd(details) {
      setSizeEnd(size(details.size))
      setReason(details.reason)
    },
    onStageChange: (details) => setStage(details.stage),
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Panel api={api} />
      <Logs>
        <Log label="onPositionChangeEnd" value={position} />
        <Log label="onSizeChangeEnd" value={sizeEnd} />
        <Log label="onStageChange" value={stage} />
        <Log label="reason" value={reason ?? "—"} />
      </Logs>
    </Stack>
  )
}
