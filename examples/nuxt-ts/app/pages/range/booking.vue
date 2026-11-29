<script setup lang="ts">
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
import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue"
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

const placementScale = createRangeScale({ min: rules.min!, max: rules.max! })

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

const bookings = shallowRef(initialBookings)
const draft = shallowRef<Draft | null>(null)
const trackEls: Record<string, HTMLDivElement | null> = {}
let created = 0
let liveRegion: LiveRegion | undefined

onMounted(() => {
  liveRegion = createLiveRegion({ level: "polite", document })
})

onBeforeUnmount(() => liveRegion?.destroy())

const announce = (message: string) => liveRegion?.announce(message)

const getScale = (track: string) =>
  createRangeScale({ min: rules.min!, max: rules.max!, rect: trackEls[track]!.getBoundingClientRect() })

const getRules = (track: string, id: string): RangeRules<Booking> => ({
  ...rules,
  track,
  others: bookings.value.filter((booking) => booking.track === track && booking.id !== id),
  allowed: getOpenHours(track),
})

const getTrackAt = (point: { x: number; y: number }) => {
  const boxes = rooms.map((room) => ({ track: room, rect: trackEls[room]!.getBoundingClientRect() }))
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
    bookings.value = applyRangeEdit(bookings.value, [{ after: booking }])
    announce(`Added ${describe(booking)}`)
    return
  }
  bookings.value = applyRangeEdit(bookings.value, next.changes)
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
    draft.value = latest
  }

  trackDrag(document, {
    startPoint: point,
    pointerId: event.pointerId,
    threshold: DRAG_THRESHOLD,
    cancelOnEscape: true,
    onMove: ({ point }) => update(point),
    onEnd: ({ started, cancelled }) => {
      draft.value = null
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

const moveToRoom = (booking: Booking, room: string | undefined): Draft | null => {
  if (!room) return null
  return moveRange(booking, booking.start, getRules(room, booking.id))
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
    bookings.value = bookings.value.filter((other) => other.id !== booking.id)
    announce(`Deleted ${describe(booking)}`)
    return
  }

  const run = keys[event.key]
  if (!run) return
  event.preventDefault()
  const next = run()
  if (next) commit(next, booking)
}

const visible = computed(() => (draft.value ? applyRangeEdit(bookings.value, draft.value.changes) : bookings.value))

const roomBookings = (room: string) =>
  visible.value
    .filter((booking) => booking.track === room)
    .map((booking) => ({ booking, place: placementScale.getPlacement(booking) }))
    .filter((item) => item.place != null)

const sortedBookings = computed(() => bookings.value.slice().sort((a, b) => a.start - b.start))
</script>

<template>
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
            <span
              v-for="hour in hours"
              :key="hour"
              :style="{ insetInlineStart: `${((hour * 60 - rules.min!) / (rules.max! - rules.min!)) * 100}%` }"
            >
              {{ hour }}:00
            </span>
          </div>
        </div>

        <div v-for="room in rooms" :key="room" class="range-booking-row">
          <span class="range-booking-room">{{ room }}</span>
          <div
            class="range-booking-track"
            :data-track="room"
            :ref="
              (el) => {
                trackEls[room] = el as HTMLDivElement | null
              }
            "
            @pointerdown="startEdit($event, room, null)"
          >
            <span
              v-for="stretch in closed[room] ?? []"
              :key="stretch.start"
              class="range-booking-closed"
              :style="{
                insetInlineStart: `${placementScale.getPlacement(stretch)!.offset * 100}%`,
                width: `${placementScale.getPlacement(stretch)!.size * 100}%`,
              }"
            >
              Closed
            </span>
            <div
              v-for="{ booking, place } in roomBookings(room)"
              :key="booking.id"
              class="range-booking-block"
              role="button"
              tabindex="0"
              :aria-label="describe(booking)"
              :data-id="booking.id"
              :data-dragging="draft?.range.id === booking.id || undefined"
              :data-invalid="(draft?.range.id === booking.id && !draft.valid) || undefined"
              :style="{ insetInlineStart: `${place!.offset * 100}%`, width: `${place!.size * 100}%` }"
              @pointerdown="startEdit($event, room, booking)"
              @keydown="onBookingKeyDown($event, booking)"
            >
              <span
                class="range-booking-handle"
                data-edge="start"
                @pointerdown="startEdit($event, room, booking, 'start')"
              />
              <span class="range-booking-title">{{ booking.title }}</span>
              <span class="range-booking-time">{{ clock(booking.start) }}–{{ clock(booking.end) }}</span>
              <span
                class="range-booking-handle"
                data-edge="end"
                @pointerdown="startEdit($event, room, booking, 'end')"
              />
            </div>
          </div>
        </div>
      </div>

      <ul class="range-booking-list" data-testid="bookings">
        <li v-for="booking in sortedBookings" :key="booking.id">
          {{ booking.title }}: {{ booking.track }}, {{ clock(booking.start) }}–{{ clock(booking.end) }}
        </li>
      </ul>
    </div>
  </main>
</template>
