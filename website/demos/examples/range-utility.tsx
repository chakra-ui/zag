import { isDragStart, trackDrag } from "@zag-js/dom-query/drag"
import {
  applyRangeEdit,
  createRangeEdit,
  createRangeScale,
  stepRange,
  type RangeEdge,
  type RangeResult,
  type RangeRules,
  type TrackRange,
} from "@zag-js/utils/range"
import { useEffect, useId, useRef, useState } from "react"
import styles from "../../styles/machines/range-utility.module.css"
import { Log, Logs, Stack } from "./shared"

interface Booking extends TrackRange {
  title: string
}

// Minutes from midnight, from 9:00 to 15:00
const day = { min: 9 * 60, max: 15 * 60 }
const hours = [9, 11, 13, 15]
const scale = createRangeScale(day)

const initialBookings: Booking[] = [
  { id: "sync", title: "Sync", start: 9 * 60 + 30, end: 10 * 60 + 30 },
  { id: "review", title: "Review", start: 11 * 60, end: 12 * 60 + 30 },
  { id: "demo", title: "Demo", start: 13 * 60 + 30, end: 14 * 60 + 30 },
]

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`

const describe = (booking: Booking) =>
  `${booking.title}, ${clock(booking.start)} – ${clock(booking.end)}`

export function RangeBooking() {
  const hintId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const stopRef = useRef<VoidFunction>(undefined)
  const [bookings, setBookings] = useState(initialBookings)
  const [draft, setDraft] = useState<RangeResult<Booking> | null>(null)
  const [last, setLast] = useState<RangeResult<Booking>>()

  useEffect(() => () => stopRef.current?.(), [])

  const getRules = (id: string): RangeRules<Booking> => ({
    ...day,
    step: 15,
    minSize: 30,
    overlap: "reject",
    others: bookings.filter((booking) => booking.id !== id),
  })

  function commit(result: RangeResult<Booking>) {
    setLast(result)
    if (!result.valid) return
    setBookings((prev) => applyRangeEdit(prev, result.changes))
  }

  function startEdit(
    event: React.PointerEvent,
    booking: Booking,
    edge?: RangeEdge,
  ) {
    if (!isDragStart(event.nativeEvent)) return
    // an edge sits inside its booking, which would start a move
    event.stopPropagation()

    const track = createRangeScale({
      ...day,
      rect: trackRef.current!.getBoundingClientRect(),
    })
    const startPoint = { x: event.clientX, y: event.clientY }
    const value = track.valueAt(startPoint)
    const edit = edge
      ? createRangeEdit({ type: "resize", edge, range: booking, value })
      : createRangeEdit({ type: "move", range: booking, value })
    let latest: RangeResult<Booking> | null = null

    stopRef.current = trackDrag(document, {
      startPoint,
      pointerId: event.pointerId,
      threshold: 4,
      cancelOnEscape: true,
      onMove({ point }) {
        latest = edit.update(track.valueAt(point), getRules(booking.id))
        setDraft(latest)
      },
      onEnd({ cancelled }) {
        setDraft(null)
        if (!cancelled && latest) commit(latest)
      },
    })
  }

  function onKeyDown(event: React.KeyboardEvent, booking: Booking) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    commit(
      stepRange(
        booking,
        {
          type: event.shiftKey ? "resize" : "move",
          direction: event.key === "ArrowLeft" ? -1 : 1,
        },
        getRules(booking.id),
      ),
    )
  }

  const shown = draft ? applyRangeEdit(bookings, draft.changes) : bookings
  const result = draft ?? last

  return (
    <Stack align="center">
      <div className={styles.Root}>
        <div className={styles.Axis} aria-hidden>
          {hours.map((hour) => (
            <span
              key={hour}
              style={{ left: `${scale.toFraction(hour * 60) * 100}%` }}
            >
              {hour}:00
            </span>
          ))}
        </div>
        <div ref={trackRef} className={styles.Track}>
          {shown.map((booking) => {
            const place = scale.getPlacement(booking)
            if (!place) return null
            const editing = draft?.range.id === booking.id
            return (
              <div
                key={booking.id}
                role="button"
                tabIndex={0}
                className={styles.Booking}
                aria-label={describe(booking)}
                aria-describedby={hintId}
                data-dragging={editing || undefined}
                data-invalid={(editing && !draft.valid) || undefined}
                style={{
                  left: `${place.offset * 100}%`,
                  width: `${place.size * 100}%`,
                }}
                onPointerDown={(event) => startEdit(event, booking)}
                onKeyDown={(event) => onKeyDown(event, booking)}
              >
                <span
                  className={styles.Edge}
                  data-edge="start"
                  onPointerDown={(event) => startEdit(event, booking, "start")}
                />
                <span className={styles.Title}>{booking.title}</span>
                <span
                  className={styles.Edge}
                  data-edge="end"
                  onPointerDown={(event) => startEdit(event, booking, "end")}
                />
              </div>
            )
          })}
        </div>
      </div>
      <p id={hintId} className={styles.Hint}>
        Drag a booking or its edges, or use the arrow keys, with Shift to
        resize. Overlaps are refused.
      </p>
      <Logs>
        <Log label="range" value={result ? describe(result.range) : "—"} />
        <Log label="valid" value={result ? String(result.valid) : "—"} />
        <Log label="reason" value={result?.reason ?? "—"} />
      </Logs>
    </Stack>
  )
}

export const rangeUtilityExamples = {
  RangeBooking,
}
