import { trackDrag } from "@zag-js/dom-query/drag"
import { createLiveRegion, type LiveRegion } from "@zag-js/dom-query/live-region"
import {
  applyRangeEdit,
  createRangeEdit,
  createRangeScale,
  getNearestTrack,
  moveRange,
  stepRange,
  type RangeEdge,
  type RangeReason,
  type RangeResult,
  type RangeRules,
  type TrackRange,
} from "@zag-js/utils/range"
import { For, Show, createMemo, createSignal, onSettled } from "solid-js"
import "@styles/range-booking.css"

interface Booking extends TrackRange {
  track: string
  title: string
}

type Draft = RangeResult<Booking>

const rooms = ["Orion", "Lyra", "Vega"]
const hours = Array.from({ length: 9 }, (_, i) => 9 + i)

// minutes from midnight, from 9:00 to 18:00, in quarter hours
const rules: RangeRules = { min: 9 * 60, max: 18 * 60, step: 15, minSize: 30, overlap: "reject" }

// Vega is closed for cleaning over lunch
const closed: Record<string, { start: number; end: number }[]> = {
  Vega: [{ start: 12 * 60, end: 13 * 60 }],
}

const getOpenHours = (room: string) => {
  const open: { start: number; end: number }[] = []
  let from = rules.min!
  for (const stretch of closed[room] ?? []) {
    open.push({ start: from, end: stretch.start })
    from = stretch.end
  }
  open.push({ start: from, end: rules.max! })
  return open
}

const placementScale = createRangeScale({ min: rules.min!, max: rules.max! })

const initialBookings: Booking[] = [
  { id: "standup", track: "Orion", title: "Standup", start: 9 * 60 + 30, end: 10 * 60 },
  { id: "design", track: "Orion", title: "Design review", start: 11 * 60, end: 12 * 60 + 30 },
  { id: "interview", track: "Lyra", title: "Interview", start: 10 * 60, end: 11 * 60 },
  { id: "planning", track: "Vega", title: "Planning", start: 13 * 60, end: 15 * 60 },
]

const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`

// how far a press moves before it edits, so a click stays a click
const DRAG_THRESHOLD = 4
const CLICK_SIZE = 60

const describe = (booking: Booking) =>
  `${booking.title}, ${booking.track}, ${clock(booking.start)} to ${clock(booking.end)}`

// a drawn booking's placeholder, until it's saved
const DRAFT_ID = "draft"
const newBooking = (track: string): Booking => ({ id: DRAFT_ID, title: "New booking", track, start: 0, end: 0 })

const refusal = (track: string, reason: RangeReason | undefined) =>
  `${track} is ${reason === "availability" ? "closed" : "booked"} then`

export default function Page() {
  const [bookings, setBookings] = createSignal(initialBookings)
  const [draft, setDraft] = createSignal<Draft | null>(null)
  const tracks: Record<string, HTMLDivElement> = {}
  let created = 0
  let liveRegion: LiveRegion | undefined

  onSettled(() => {
    liveRegion = createLiveRegion({ level: "polite", document })
    return () => liveRegion?.destroy()
  })

  const announce = (message: string) => liveRegion?.announce(message)

  const getScale = (track: string) =>
    createRangeScale({ min: rules.min!, max: rules.max!, rect: tracks[track].getBoundingClientRect() })

  const getRules = (track: string, id: string): RangeRules<Booking> => ({
    ...rules,
    track,
    others: bookings().filter((booking) => booking.track === track && booking.id !== id),
    allowed: getOpenHours(track),
  })

  const getTrackAt = (point: { x: number; y: number }) => {
    const boxes = rooms.map((room) => ({ track: room, rect: tracks[room].getBoundingClientRect() }))
    return getNearestTrack(boxes, point)!
  }

  // a booking that moves rooms renders anew there, so focus follows it
  const focusLater = (id: string) =>
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus())

  const commit = (next: Draft, before: Booking) => {
    const isNew = before.id === DRAFT_ID
    if (!next.valid) {
      const reason = refusal(next.range.track, next.reason)
      announce(isNew ? reason : `${before.title} put back: ${reason}`)
      return
    }
    if (isNew) {
      const booking = { ...next.range, id: `booking-${++created}` }
      setBookings((prev) => applyRangeEdit(prev, [{ after: booking }]))
      announce(`Added ${describe(booking)}`)
      return
    }
    setBookings((prev) => applyRangeEdit(prev, next.changes))
    announce(describe(next.range))
    if (next.range.track !== before.track) focusLater(before.id)
  }

  const startEdit = (event: PointerEvent, track: string, booking: Booking | null, edge?: RangeEdge) => {
    if (event.button !== 0) return
    // no text selection or native drag; a pressed booking still takes focus
    event.preventDefault()
    event.stopPropagation()
    if (booking) document.querySelector<HTMLElement>(`[data-id="${booking.id}"]`)?.focus()

    const point = { x: event.clientX, y: event.clientY }
    const pressed = getScale(track).valueAt(point)
    const source = booking ?? newBooking(track)
    const edit = !booking
      ? createRangeEdit({ type: "draw", value: pressed, range: source })
      : edge
        ? createRangeEdit({ type: "resize", edge, range: booking, value: pressed })
        : createRangeEdit({ type: "move", range: booking, value: pressed })
    let latest: Draft | null = null

    const update = (point: { x: number; y: number }) => {
      // a moved booking can change rooms; a resize or a new booking stays in its own
      const nextTrack = booking && !edge ? getTrackAt(point) : track
      latest = edit.update(getScale(nextTrack).valueAt(point), getRules(nextTrack, source.id))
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
          if (booking) return
          const result = edit.update(pressed, { ...getRules(track, source.id), size: CLICK_SIZE })
          return commit(result, source)
        }
        if (latest) commit(latest, source)
      },
    })
  }

  const onBookingKeyDown = (event: KeyboardEvent, booking: Booking) => {
    // keys with a modifier belong to the browser or the page
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const index = rooms.indexOf(booking.track)
    const step = (type: "move" | "resize", direction: 1 | -1) =>
      stepRange(booking, { type, direction }, getRules(booking.track, booking.id))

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
    return moveRange(booking, booking.start, getRules(room, booking.id))
  }

  const visible = createMemo(() => {
    const current = draft()
    return current ? applyRangeEdit(bookings(), current.changes) : bookings()
  })

  const sorted = createMemo(() =>
    bookings()
      .slice()
      .sort((a, b) => a.start - b.start),
  )

  return (
    <main class="range-booking">
      <div class="range-booking-root">
        <p class="text-sm text-muted">
          Drag on an empty stretch to book a room, or click to book an hour. Drag a booking to move it, or its edges to
          resize it. Bookings snap to quarter hours, can't overlap, and stay out of Vega while it's closed. Focus a
          booking and use the arrows, Shift with them, or Delete. Escape cancels a drag.
        </p>

        <div class="range-booking-board" data-testid="board">
          <div class="range-booking-row range-booking-axis" aria-hidden="true">
            <span />
            <div class="range-booking-track">
              <For each={hours}>
                {(hour) => (
                  <span
                    style={{ "inset-inline-start": `${((hour * 60 - rules.min!) / (rules.max! - rules.min!)) * 100}%` }}
                  >
                    {hour}:00
                  </span>
                )}
              </For>
            </div>
          </div>

          <For each={rooms}>
            {(room) => (
              <div class="range-booking-row">
                <span class="range-booking-room">{room}</span>
                <div
                  class="range-booking-track"
                  data-track={room}
                  ref={(el) => {
                    tracks[room] = el
                  }}
                  onPointerDown={(event) => startEdit(event, room, null)}
                >
                  <For each={closed[room] ?? []}>
                    {(stretch) => {
                      const place = placementScale.getPlacement(stretch)!
                      return (
                        <span
                          class="range-booking-closed"
                          style={{ "inset-inline-start": `${place.offset * 100}%`, width: `${place.size * 100}%` }}
                        >
                          Closed
                        </span>
                      )
                    }}
                  </For>
                  <For keyed={(booking) => booking.id} each={visible().filter((booking) => booking.track === room)}>
                    {(booking) => (
                      <BookingBlock
                        booking={booking()}
                        dragging={draft()?.range.id === booking().id}
                        invalid={draft()?.range.id === booking().id && !draft()!.valid}
                        onPointerDown={(event, edge) => startEdit(event, room, booking(), edge)}
                        onKeyDown={(event) => onBookingKeyDown(event, booking())}
                      />
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>
        </div>

        <ul class="range-booking-list" data-testid="bookings">
          <For each={sorted()}>
            {(booking) => (
              <li>
                {booking.title}: {booking.track}, {clock(booking.start)}–{clock(booking.end)}
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  )
}

interface BookingBlockProps {
  booking: Booking
  dragging?: boolean
  invalid?: boolean
  onPointerDown?: (event: PointerEvent, edge?: RangeEdge) => void
  onKeyDown?: (event: KeyboardEvent) => void
}

function BookingBlock(props: BookingBlockProps) {
  const placement = createMemo(() => createRangeScale({ min: rules.min!, max: rules.max! }).getPlacement(props.booking))

  return (
    <Show when={placement()}>
      {(placement) => (
        <div
          class="range-booking-block"
          role="button"
          tabindex={props.onKeyDown ? 0 : -1}
          aria-label={`${props.booking.title}, ${props.booking.track}, ${clock(props.booking.start)} to ${clock(props.booking.end)}`}
          data-id={props.booking.id}
          data-dragging={props.dragging || undefined}
          data-invalid={props.invalid || undefined}
          style={{ "inset-inline-start": `${placement().offset * 100}%`, width: `${placement().size * 100}%` }}
          onPointerDown={(event) => props.onPointerDown?.(event)}
          onKeyDown={(event) => props.onKeyDown?.(event)}
        >
          <span
            class="range-booking-handle"
            data-edge="start"
            onPointerDown={(event) => props.onPointerDown?.(event, "start")}
          />
          <span class="range-booking-title">{props.booking.title}</span>
          <span class="range-booking-time">
            {clock(props.booking.start)}–{clock(props.booking.end)}
          </span>
          <span
            class="range-booking-handle"
            data-edge="end"
            onPointerDown={(event) => props.onPointerDown?.(event, "end")}
          />
        </div>
      )}
    </Show>
  )
}
