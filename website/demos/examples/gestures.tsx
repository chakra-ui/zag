import { isDragStart, trackDrag } from "@zag-js/dom-query/drag"
import {
  LONG_PRESS_STYLE,
  trackLongPress,
  trackPress,
  type PressDetails,
} from "@zag-js/dom-query/press"
import {
  isDismissSwipe,
  isSwipeIgnored,
  trackSwipe,
  type SwipeDirection,
} from "@zag-js/dom-query/swipe"
import { useEffect, useId, useRef, useState } from "react"
import { HiX } from "react-icons/hi"
import { LuMinus, LuPlus } from "react-icons/lu"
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

const MIN_QUANTITY = 0
const MAX_QUANTITY = 50

export function GesturesLongPressRepeat() {
  const [quantity, setQuantity] = useState(10)
  const [count, setCount] = useState(0)
  // holds outlive a render, so they read the quantity from here
  const quantityRef = useRef(quantity)
  const stopRef = useRef<VoidFunction>(undefined)

  useEffect(() => () => stopRef.current?.(), [])

  // returns whether there's room for another step
  function step(direction: 1 | -1) {
    const next = Math.min(
      MAX_QUANTITY,
      Math.max(MIN_QUANTITY, quantityRef.current + direction),
    )
    quantityRef.current = next
    setQuantity(next)
    return direction === 1 ? next < MAX_QUANTITY : next > MIN_QUANTITY
  }

  function getButtonProps(direction: 1 | -1) {
    return {
      type: "button" as const,
      className: styles.Step,
      style: LONG_PRESS_STYLE,
      // a tap or a key; the click that ends a hold is swallowed
      onClick() {
        step(direction)
      },
      onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
        if (!isDragStart(event.nativeEvent)) return
        const el = event.currentTarget
        setCount(0)
        stopRef.current = trackLongPress(el.ownerDocument, {
          startPoint: { x: event.clientX, y: event.clientY },
          pointerId: event.pointerId,
          target: el,
          delay: 400,
          interval: (count) => (count > 10 ? 30 : 100),
          onHold(details) {
            setCount(details.count)
            return step(direction)
          },
        })
      },
    }
  }

  return (
    <Stack align="center">
      <div role="group" aria-label="Quantity" className={styles.Stepper}>
        <button
          {...getButtonProps(-1)}
          aria-label="Decrease"
          aria-disabled={quantity === MIN_QUANTITY}
        >
          <LuMinus aria-hidden />
        </button>
        <output className={styles.Quantity}>{quantity}</output>
        <button
          {...getButtonProps(1)}
          aria-label="Increase"
          aria-disabled={quantity === MAX_QUANTITY}
        >
          <LuPlus aria-hidden />
        </button>
      </div>
      <Logs>
        <Log label="onHold count" value={count || "—"} />
        <Log label="interval" value={count > 10 ? "30ms" : "100ms"} />
      </Logs>
    </Stack>
  )
}

type PressType = PressDetails["pointerType"]

interface PressLog {
  start?: PressType
  end?: PressType
  press?: PressType
}

export function PressEvents() {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [pressed, setPressed] = useState(false)
  const [log, setLog] = useState<PressLog>({})

  useEffect(() => {
    return trackPress({
      pointerNode: buttonRef.current,
      isValidKey: (event) => event.key === "Enter" || event.key === " ",
      onPressStart({ pointerType }) {
        setPressed(true)
        setLog({ start: pointerType })
      },
      onPressEnd({ pointerType }) {
        setPressed(false)
        setLog((prev) => ({ ...prev, end: pointerType }))
      },
      onPress({ pointerType }) {
        setLog((prev) => ({ ...prev, press: pointerType }))
      },
    })
  }, [])

  return (
    <Stack align="center">
      <button
        ref={buttonRef}
        type="button"
        className={styles.Press}
        data-pressed={pressed || undefined}
      >
        Press me
      </button>
      <p className={styles.Hint}>
        Slide off before letting go, and <code>onPress</code> doesn’t run.
      </p>
      <Logs>
        <Log label="onPressStart" value={show(log.start)} />
        <Log label="onPressEnd" value={show(log.end)} />
        <Log label="onPress" value={show(log.press)} />
      </Logs>
    </Stack>
  )
}

interface Offset {
  x: number
  y: number
}

const KEY_STEP = 8
const arrows: Record<string, Offset> = {
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
}

export function GesturesDrag() {
  const hintId = useId()
  const areaRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState<Offset>({ x: 24, y: 24 })
  const [dragging, setDragging] = useState(false)
  const [move, setMove] = useState<{ offset: Offset; velocity: Offset }>()
  const [end, setEnd] = useState<{ moved: boolean; cancelled: boolean }>()
  const stopRef = useRef<VoidFunction>(undefined)

  useEffect(() => () => stopRef.current?.(), [])

  function place(from: Offset, by: Offset): Offset {
    const area = areaRef.current!
    const box = boxRef.current!
    const maxX = area.clientWidth - box.offsetWidth
    const maxY = area.clientHeight - box.offsetHeight
    return {
      x: Math.min(maxX, Math.max(0, from.x + by.x)),
      y: Math.min(maxY, Math.max(0, from.y + by.y)),
    }
  }

  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (!isDragStart(event.nativeEvent)) return
    const el = event.currentTarget
    const from = position
    setDragging(true)

    stopRef.current = trackDrag(el.ownerDocument, {
      startPoint: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
      capture: el,
      cancelOnEscape: true,
      onMove({ offset, velocity }) {
        setPosition(place(from, offset))
        setMove({ offset, velocity })
      },
      onEnd({ moved, cancelled }) {
        setDragging(false)
        if (cancelled) setPosition(from)
        setEnd({ moved, cancelled })
      },
    })
  }

  // the utility follows pointers, so keys move the box on their own
  function onKeyDown(event: React.KeyboardEvent) {
    const by = arrows[event.key]
    if (!by || dragging) return
    event.preventDefault()
    setPosition((prev) => place(prev, by))
  }

  return (
    <Stack align="center">
      <div ref={areaRef} className={styles.Area}>
        <button
          ref={boxRef}
          type="button"
          className={styles.Box}
          data-dragging={dragging || undefined}
          aria-describedby={hintId}
          style={{ translate: `${position.x}px ${position.y}px` }}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
        >
          Drag me
        </button>
      </div>
      <p id={hintId} className={styles.Hint}>
        Drag it or use the arrow keys. Escape cancels a drag.
      </p>
      <Logs>
        <Log
          label="offset"
          value={
            move
              ? `${Math.round(move.offset.x)}, ${Math.round(move.offset.y)}`
              : "—"
          }
        />
        <Log
          label="velocity"
          value={
            move
              ? `${move.velocity.x.toFixed(2)}, ${move.velocity.y.toFixed(2)}`
              : "—"
          }
        />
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
  GesturesLongPressRepeat,
  PressEvents,
  GesturesDrag,
  GesturesSwipe,
}
