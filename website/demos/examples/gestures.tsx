import { isDragStart } from "@zag-js/dom-query/drag"
import { LONG_PRESS_STYLE, trackLongPress } from "@zag-js/dom-query/press"
import {
  isDismissSwipe,
  isSwipeIgnored,
  trackSwipe,
  type SwipeDirection,
} from "@zag-js/dom-query/swipe"
import { useEffect, useRef, useState } from "react"
import { HiX } from "react-icons/hi"
import styles from "../../styles/machines/gestures.module.css"
import { Button, Controls, Log, Logs, Stack, show } from "./shared"

const HOLD_DELAY = 1000

type HoldStatus = "idle" | "pressing" | "done"

export function GesturesLongPress() {
  const [status, setStatus] = useState<HoldStatus>("idle")
  const [end, setEnd] = useState<{ held: boolean; cancelled: boolean }>()
  const stopRef = useRef<VoidFunction>(undefined)
  const keyTimerRef = useRef<number>(undefined)

  useEffect(() => {
    return () => {
      stopRef.current?.()
      window.clearTimeout(keyTimerRef.current)
    }
  }, [])

  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (!isDragStart(event.nativeEvent) || status === "done") return
    const el = event.currentTarget
    setStatus("pressing")
    stopRef.current = trackLongPress(el.ownerDocument, {
      startPoint: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
      target: el,
      delay: HOLD_DELAY,
      onHold() {
        setStatus("done")
      },
      onEnd(details) {
        if (!details.held) setStatus("idle")
        setEnd({ held: details.held, cancelled: details.cancelled })
      },
    })
  }

  // the utility follows pointers, so keys get their own timer
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return
    event.preventDefault()
    if (event.repeat || status !== "idle") return
    setStatus("pressing")
    keyTimerRef.current = window.setTimeout(() => setStatus("done"), HOLD_DELAY)
  }

  function onKeyUp(event: React.KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return
    window.clearTimeout(keyTimerRef.current)
    setStatus((prev) => (prev === "pressing" ? "idle" : prev))
  }

  return (
    <Stack align="center">
      <button
        type="button"
        className={styles.Hold}
        style={
          {
            ...LONG_PRESS_STYLE,
            "--hold-delay": `${HOLD_DELAY}ms`,
          } as React.CSSProperties
        }
        data-state={status}
        disabled={status === "done"}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={() => {
          window.clearTimeout(keyTimerRef.current)
          setStatus((prev) => (prev === "pressing" ? "idle" : prev))
        }}
      >
        <span className={styles.Fill} aria-hidden />
        <span className={styles.Label}>
          {status === "done" ? "Deleted" : "Hold to delete"}
        </span>
      </button>
      <Controls>
        <Button disabled={status !== "done"} onClick={() => setStatus("idle")}>
          Reset
        </Button>
      </Controls>
      <Logs>
        <Log label="onEnd" value={show(end)} />
      </Logs>
    </Stack>
  )
}

const notifications = [
  { id: "build", title: "Build finished", body: "main passed in 2m 14s" },
  { id: "comment", title: "New comment", body: "Ana replied to your review" },
  { id: "deploy", title: "Deploy ready", body: "Preview is live" },
]

interface SwipeEnd {
  direction: SwipeDirection | null
  displacement: number
  velocity: number
  dismissed: boolean
}

export function GesturesSwipe() {
  const [items, setItems] = useState(notifications)
  const [end, setEnd] = useState<SwipeEnd>()

  return (
    <Stack align="center">
      <ul className={styles.List}>
        {items.map((item) => (
          <SwipeCard
            key={item.id}
            title={item.title}
            body={item.body}
            onSwipeEnd={setEnd}
            onDismiss={() =>
              setItems((prev) => prev.filter((each) => each.id !== item.id))
            }
          />
        ))}
        {items.length === 0 && <li className={styles.Empty}>All clear</li>}
      </ul>
      <Controls>
        <Button
          disabled={items.length === notifications.length}
          onClick={() => setItems(notifications)}
        >
          Reset
        </Button>
      </Controls>
      <Logs>
        <Log
          label="onEnd"
          value={
            end
              ? `${end.direction ?? "—"}, ${Math.round(end.displacement)}px, ${end.velocity.toFixed(2)}px/ms`
              : "—"
          }
        />
        <Log label="dismissed" value={show(end?.dismissed)} />
      </Logs>
    </Stack>
  )
}

function SwipeCard(props: {
  title: string
  body: string
  onDismiss: VoidFunction
  onSwipeEnd: (details: SwipeEnd) => void
}) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState<SwipeDirection | null>(null)
  const stopRef = useRef<VoidFunction>(undefined)

  useEffect(() => () => stopRef.current?.(), [])

  function onPointerDown(event: React.PointerEvent<HTMLLIElement>) {
    const native = event.nativeEvent
    if (!isDragStart(native) || isSwipeIgnored(native) || leaving) return
    const el = event.currentTarget

    stopRef.current = trackSwipe(el.ownerDocument, {
      startPoint: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
      target: native.target,
      capture: el,
      directions: ["left", "right"],
      cancelOnEscape: true,
      onStart() {
        setDragging(true)
      },
      onMove(details) {
        setOffset(details.offset.x)
      },
      onEnd(details) {
        setDragging(false)
        const dismissed =
          !details.cancelled &&
          details.direction != null &&
          isDismissSwipe({
            displacement: details.displacement,
            furthest: details.furthest,
            velocity: details.velocity,
            distance: el.offsetWidth / 3,
          })
        if (dismissed) setLeaving(details.direction)
        else setOffset(0)
        props.onSwipeEnd({
          direction: details.direction,
          displacement: details.displacement,
          velocity: details.velocity,
          dismissed,
        })
      },
    })
  }

  return (
    <li
      className={styles.Card}
      data-dragging={dragging || undefined}
      data-leaving={leaving ?? undefined}
      style={{ "--offset": `${offset}px` } as React.CSSProperties}
      onPointerDown={onPointerDown}
      onTransitionEnd={(event) => {
        if (leaving && event.target === event.currentTarget) props.onDismiss()
      }}
    >
      <div className={styles.Text}>
        <strong>{props.title}</strong>
        <span>{props.body}</span>
      </div>
      <button
        type="button"
        className={styles.Close}
        aria-label={`Dismiss ${props.title}`}
        data-swipe-ignore=""
        onClick={() => setLeaving("right")}
      >
        <HiX />
      </button>
    </li>
  )
}

export const gesturesExamples = {
  GesturesLongPress,
  GesturesSwipe,
}
