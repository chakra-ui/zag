import { fromDate, parseDateTime, toCalendar, toCalendarDateTime, type CalendarDateTime } from "@internationalized/date"
import { createRangeScale, type RangeRules } from "@zag-js/utils/range"
import type {
  DragState,
  SchedulerEvent,
  SchedulerPayload,
  SchedulerResource,
  TimelineRow,
  TimelineState,
} from "../scheduler.types"
import { getDaysBetween, getMinutesSinceMidnight, startOfDay, toMinutes, type DayBounds, type TimeRange } from "./date"

/**
 * Where an edit happens: a day column of the time grid, or a lane of the timeline.
 * Each turns pointer positions and dates into numbers, so the range rules do the editing.
 */
export interface TimeTrack {
  resourceId: string | undefined
  /** The bounds and grid for the range rules */
  rules: RangeRules
  valueAt(point: { x: number; y: number }): number
  toValue(date: CalendarDateTime): number
  toDate(value: number, ref: CalendarDateTime): CalendarDateTime
}

/** A day column runs down, in wall-clock minutes from its midnight, so a DST day keeps its hour lines */
export function createColumnTrack(el: HTMLElement, params: DayBounds & { slotInterval: number }): TimeTrack {
  const day = startOfDay(parseDateTime(el.dataset.date!))
  const midnight = toMinutes(day)
  const min = params.dayStartHour * 60
  const max = params.dayEndHour * 60
  const scale = createRangeScale({ min, max, rect: el.getBoundingClientRect(), orientation: "vertical" })

  return {
    resourceId: el.dataset.resource,
    rules: { min, max, step: params.slotInterval, minSize: params.slotInterval },
    valueAt: scale.valueAt,
    toValue: (date) => toMinutes(date) - midnight,
    toDate: (value, ref) => toCalendar(day.add({ minutes: value }), ref.calendar),
  }
}

/** A timeline lane runs across, in epoch milliseconds, so a DST day keeps its real length */
export function createLaneTrack(
  el: HTMLElement,
  params: { range: TimeRange; timeZone: string; slotInterval: number; rtl: boolean },
): TimeTrack {
  const { range, timeZone, slotInterval, rtl } = params
  const bounds = getTimelineBounds(range, timeZone)
  const scale = createRangeScale({ ...bounds, rect: el.getBoundingClientRect(), dir: rtl ? "rtl" : "ltr" })

  return {
    resourceId: el.dataset.resource,
    rules: { ...bounds, step: slotInterval * 60_000, minSize: slotInterval * 60_000 },
    valueAt: scale.valueAt,
    toValue: (date) => date.toDate(timeZone).getTime(),
    toDate: (value, ref) => toCalendar(toCalendarDateTime(fromDate(new Date(value), timeZone)), ref.calendar),
  }
}

export const toTrackRange = (track: TimeTrack, range: TimeRange) => ({
  start: track.toValue(range.start),
  end: track.toValue(range.end),
})

/** Back to dates, in the calendar system of the range they came from */
export const fromTrackRange = (track: TimeTrack, range: { start: number; end: number }, ref: TimeRange) => ({
  start: track.toDate(range.start, ref.start),
  end: track.toDate(range.end, ref.end),
})

/* -----------------------------------------------------------------------------
 * Timeline: one lane per resource and one slot per day, on epoch milliseconds
 * -----------------------------------------------------------------------------*/

export const getTimelineBounds = (range: TimeRange, timeZone: string) => ({
  min: range.start.toDate(timeZone).getTime(),
  max: range.end.add({ days: 1 }).toDate(timeZone).getTime(),
})

export const toTimelineRange = (range: TimeRange, timeZone: string) => ({
  start: range.start.toDate(timeZone).getTime(),
  end: range.end.toDate(timeZone).getTime(),
})

// the lane a timeline falls back to without resources
const UNGROUPED_ROWS: TimelineRow<any>[] = [{ id: "all", title: "All" }]

export function createTimelineLayout<E extends SchedulerPayload>(params: {
  range: TimeRange
  resources: SchedulerResource<E>[]
  days: CalendarDateTime[]
  timeZone: string
  formatSlotLabel: (date: Date) => string
}) {
  const { range, resources, days, timeZone, formatSlotLabel } = params
  const scale = createRangeScale(getTimelineBounds(range, timeZone))
  let state: TimelineState<E> | undefined

  return {
    /** Where an event sits along the range, cut to it. Null when it falls outside. */
    getSpan: (event: TimeRange) => scale.getPlacement(toTimelineRange(event, timeZone)),
    /** Built on first call, so views that never render a timeline pay nothing */
    getState(): TimelineState<E> {
      state ??= {
        rows: resources.length
          ? resources.map((resource) => ({ id: resource.id, title: resource.title, resource }))
          : UNGROUPED_ROWS,
        slots: days.map((date) => {
          const end = date.add({ days: 1 })
          return {
            start: date,
            end,
            label: formatSlotLabel(date.toDate(timeZone)),
            ...scale.getPlacement(toTimelineRange({ start: date, end }, timeZone))!,
          }
        }),
      }
      return state
    },
  }
}

/* -----------------------------------------------------------------------------
 * Drag state
 * -----------------------------------------------------------------------------*/

/** Null unless an edit is under way and everything it refers to is still there */
export function getDragState<E extends SchedulerPayload>(params: {
  isDragging: boolean
  isResizing: boolean
  liveDrag: { eventId: string; start: CalendarDateTime; end: CalendarDateTime; allDay: boolean } | null
  /** Where the edit started */
  snapshot: TimeRange | null
  eventsById: Map<string, SchedulerEvent<E>>
}): DragState<E> | null {
  const { isDragging, isResizing, liveDrag, snapshot, eventsById } = params
  const event = liveDrag && eventsById.get(liveDrag.eventId)
  if (!(isDragging || isResizing) || !liveDrag || !event || !snapshot) return null
  const { start, end, allDay } = liveDrag
  return { kind: isResizing ? "resize" : "drag", event, start, end, origin: snapshot, allDay }
}

/** How far a drop moved an event, as whole days plus a time-of-day shift */
export const getDropDelta = (from: CalendarDateTime, to: CalendarDateTime) => ({
  days: getDaysBetween(from, to),
  minutes: getMinutesSinceMidnight(to) - getMinutesSinceMidnight(from),
})
