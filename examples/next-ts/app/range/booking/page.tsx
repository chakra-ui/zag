"use client"

import { trackDrag } from "@zag-js/dom-query/drag"
import {
  createRangeEdit,
  createRangeScale,
  isRangeFree,
  stepRange,
  type RangeEdit,
  type RangeResult,
  type RangeRules,
  type TrackRange,
} from "@zag-js/utils/range"
import { createLiveRegion, type LiveRegion } from "@zag-js/dom-query/live-region"
import { useEffect, useRef, useState } from "react"
import "@styles/range-booking.css"

interface Booking extends TrackRange {
  track: string
  title: string
}

interface Draft extends RangeResult {
  id: string | null
  track: string
}

const rooms = ["Orion", "Lyra", "Vega"]
const hours = Array.from({ length: 9 }, (_, i) => 9 + i)

// minutes from midnight, from 9:00 to 18:00, in quarter hours
const rules: RangeRules = { min: 9 * 60, max: 18 * 60, step: 15, minSize: 30, overlap: "reject" }

const initialBookings: Booking[] = [
  { id: "standup", track: "Orion", title: "Standup", start: 9 * 60 + 30, end: 10 * 60 },
  { id: "design", track: "Orion", title: "Design review", start: 11 * 60, end: 12 * 60 + 30 },
  { id: "interview", track: "Lyra", title: "Interview", start: 10 * 60, end: 11 * 60 },
  { id: "planning", track: "Vega", title: "Planning", start: 13 * 60, end: 15 * 60 },
]

const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`

// how far a press moves before it edits, so a click stays a click
const DRAG_THRESHOLD = 4
// what a click on an empty stretch books
const CLICK_SIZE = 60

const describe = (booking: { title: string; track: string; start: number; end: number }) =>
  `${booking.title}, ${booking.track}, ${clock(booking.start)} to ${clock(booking.end)}`

export default function Page() {
  const [bookings, setBookings] = useState(initialBookings)
  const [draft, setDraft] = useState<Draft | null>(null)
  const tracksRef = useRef<Record<string, HTMLDivElement | null>>({})
  const created = useRef(0)
  const liveRegion = useRef<LiveRegion | null>(null)

  useEffect(() => {
    liveRegion.current = createLiveRegion({ level: "polite", document })
    return () => liveRegion.current?.destroy()
  }, [])

  const announce = (message: string) => liveRegion.current?.announce(message)

  const getScale = (track: string) =>
    createRangeScale({ min: rules.min!, max: rules.max!, rect: tracksRef.current[track]!.getBoundingClientRect() })

  // the rules for a track, with the other bookings there
  const getRules = (track: string, id: string | null): RangeRules => ({
    ...rules,
    others: bookings.filter((booking) => booking.track === track && booking.id !== id),
  })

  // the room under the pointer, or the nearest past the first or last
  const getTrackAt = (y: number) => {
    const first = tracksRef.current[rooms[0]]!.getBoundingClientRect()
    if (y < first.top) return rooms[0]
    return rooms.find((room) => y < tracksRef.current[room]!.getBoundingClientRect().bottom) ?? rooms[rooms.length - 1]
  }

  // a booking that moves rooms renders anew there, so focus follows it
  const focusLater = (id: string) =>
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus())

  const commit = (next: Draft, before?: Booking) => {
    if (!next.valid) {
      if (before) announce(`${before.title} put back: ${next.track} is booked then`)
      return
    }
    if (next.id == null) {
      const { track, start, end } = next
      const booking: Booking = { id: `booking-${++created.current}`, title: "New booking", track, start, end }
      setBookings((prev) => [...prev, booking])
      announce(`Added ${describe(booking)}`)
      return
    }
    const booking = { ...before!, track: next.track, start: next.start, end: next.end }
    setBookings((prev) => prev.map((other) => (other.id === next.id ? booking : other)))
    announce(describe(booking))
    if (booking.track !== before!.track) focusLater(booking.id)
  }

  const startEdit = (event: React.PointerEvent, track: string, booking: Booking | null, type: RangeEdit["type"]) => {
    if (event.button !== 0) return
    // no text selection or native drag; a pressed booking still takes focus
    event.preventDefault()
    event.stopPropagation()
    if (booking) document.querySelector<HTMLElement>(`[data-id="${booking.id}"]`)?.focus()

    const point = { x: event.clientX, y: event.clientY }
    const pressed = getScale(track).valueAt(point)
    const edit = createRangeEdit({ type, range: booking ?? undefined, value: pressed })
    const id = booking?.id ?? null
    let latest: Draft | null = null

    const update = (point: { x: number; y: number }) => {
      // a moved booking can change rooms; a resize or a new booking stays in its own
      const nextTrack = type === "move" ? getTrackAt(point.y) : track
      const result = edit.update(getScale(nextTrack).valueAt(point), getRules(nextTrack, id))
      latest = { ...result, id, track: nextTrack }
      setDraft(latest)
    }

    trackDrag(document, {
      startPoint: point,
      pointerId: event.pointerId,
      threshold: DRAG_THRESHOLD,
      cancelOnEscape: true,
      onMove: ({ point }) => update(point),
      onEnd: ({ started, cancelled }) => {
        setDraft(null)
        if (cancelled) {
          if (booking && latest) announce(`${booking.title} put back`)
          return
        }
        // a click on an empty stretch books an hour; a click on a booking only focuses it
        if (!started) {
          if (type !== "draw") return
          const result = edit.update(pressed, { ...getRules(track, null), size: CLICK_SIZE })
          return commit({ ...result, id: null, track })
        }
        if (latest) commit(latest, booking ?? undefined)
      },
    })
  }

  const onBookingKeyDown = (event: React.KeyboardEvent, booking: Booking) => {
    // keys with a modifier belong to the browser or the page
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const index = rooms.indexOf(booking.track)
    const step = (type: "move" | "resize", direction: 1 | -1): Draft => ({
      ...stepRange(booking, { type, direction }, getRules(booking.track, booking.id)),
      id: booking.id,
      track: booking.track,
    })

    const keys: Record<string, () => Draft | null> = {
      ArrowLeft: () => step(event.shiftKey ? "resize" : "move", -1),
      ArrowRight: () => step(event.shiftKey ? "resize" : "move", 1),
      ArrowUp: () => (event.shiftKey ? null : moveToRoom(booking, rooms[index - 1])),
      ArrowDown: () => (event.shiftKey ? null : moveToRoom(booking, rooms[index + 1])),
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      setBookings((prev) => prev.filter((other) => other.id !== booking.id))
      announce(`Deleted ${describe(booking)}`)
      return
    }

    if (!keys[event.key]) return
    event.preventDefault()
    const next = keys[event.key]()
    if (next) commit(next, booking)
  }

  const moveToRoom = (booking: Booking, room: string | undefined): Draft | null => {
    if (!room) return null
    const others = getRules(room, booking.id).others!
    return { start: booking.start, end: booking.end, valid: isRangeFree(others, booking), id: booking.id, track: room }
  }

  // a booking being edited shows where the edit would put it
  const visible = bookings.map((booking) =>
    draft?.id === booking.id ? { ...booking, track: draft.track, start: draft.start, end: draft.end } : booking,
  )

  return (
    <main className="range-booking">
      <div className="range-booking-root">
        <p className="text-sm text-muted">
          Drag on an empty stretch to book a room, or click to book an hour. Drag a booking to move it, or its edges to
          resize it. Bookings snap to quarter hours and can't overlap. Focus a booking and use the arrows, Shift with
          them, or Delete. Escape cancels a drag.
        </p>

        <div className="range-booking-board" data-testid="board">
          <div className="range-booking-row range-booking-axis" aria-hidden>
            <span />
            <div className="range-booking-track">
              {hours.map((hour) => (
                <span
                  key={hour}
                  style={{ insetInlineStart: `${((hour * 60 - rules.min!) / (rules.max! - rules.min!)) * 100}%` }}
                >
                  {hour}:00
                </span>
              ))}
            </div>
          </div>

          {rooms.map((room) => (
            <div key={room} className="range-booking-row">
              <span className="range-booking-room">{room}</span>
              <div
                className="range-booking-track"
                data-track={room}
                ref={(el) => {
                  tracksRef.current[room] = el
                }}
                onPointerDown={(event) => startEdit(event, room, null, "draw")}
              >
                {visible
                  .filter((booking) => booking.track === room)
                  .map((booking) => (
                    <BookingBlock
                      key={booking.id}
                      booking={booking}
                      dragging={draft?.id === booking.id}
                      invalid={draft?.id === booking.id && !draft.valid}
                      onPointerDown={(event, type) => startEdit(event, room, booking, type)}
                      onKeyDown={(event) => onBookingKeyDown(event, booking)}
                    />
                  ))}

                {draft?.id == null && draft?.track === room && (
                  <BookingBlock
                    booking={{ ...draft, id: "draft", title: "New booking" }}
                    dragging
                    invalid={!draft.valid}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <ul className="range-booking-list" data-testid="bookings">
          {bookings
            .slice()
            .sort((a, b) => a.start - b.start)
            .map((booking) => (
              <li key={booking.id}>
                {booking.title}: {booking.track}, {clock(booking.start)}–{clock(booking.end)}
              </li>
            ))}
        </ul>
      </div>
    </main>
  )
}

interface BookingBlockProps {
  booking: Booking
  dragging?: boolean
  invalid?: boolean
  onPointerDown?: (event: React.PointerEvent, type: RangeEdit["type"]) => void
  onKeyDown?: (event: React.KeyboardEvent) => void
}

function BookingBlock(props: BookingBlockProps) {
  const { booking, dragging, invalid, onPointerDown, onKeyDown } = props
  const placement = createRangeScale({ min: rules.min!, max: rules.max! }).getPlacement(booking)
  if (!placement) return null

  return (
    <div
      className="range-booking-block"
      role="button"
      tabIndex={onKeyDown ? 0 : -1}
      aria-label={`${booking.title}, ${booking.track}, ${clock(booking.start)} to ${clock(booking.end)}`}
      data-id={booking.id}
      data-dragging={dragging || undefined}
      data-invalid={invalid || undefined}
      style={{ insetInlineStart: `${placement.offset * 100}%`, width: `${placement.size * 100}%` }}
      onPointerDown={(event) => onPointerDown?.(event, "move")}
      onKeyDown={onKeyDown}
    >
      <span
        className="range-booking-handle"
        data-edge="start"
        onPointerDown={(event) => onPointerDown?.(event, "resize-start")}
      />
      <span className="range-booking-title">{booking.title}</span>
      <span className="range-booking-time">
        {clock(booking.start)}–{clock(booking.end)}
      </span>
      <span
        className="range-booking-handle"
        data-edge="end"
        onPointerDown={(event) => onPointerDown?.(event, "resize-end")}
      />
    </div>
  )
}
