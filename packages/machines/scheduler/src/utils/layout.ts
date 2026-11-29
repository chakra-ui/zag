import { toCalendarDate, toCalendarDateTime, type CalendarDate, type CalendarDateTime } from "@internationalized/date"
import { clampPercent } from "@zag-js/utils/number"
import { createRangeScale, isRangeOverlapping, stackRanges } from "@zag-js/utils/range"
import type {
  AllDaySegment,
  EventPosition,
  SchedulerColumn,
  SchedulerEvent,
  SchedulerPayload,
  SchedulerResource,
} from "../scheduler.types"
import { getMinutesSinceMidnight, toDayNumber, toMinuteRange, toMinutes, type DayBounds, type TimeRange } from "./date"

/** Stand-in for an event the layout never placed: renders as a zero-height box */
export const UNPLACED_POSITION: EventPosition = { top: 0, height: 0, left: 0, width: 1, column: 0, totalColumns: 1 }

const ALL_DAY_POSITION: EventPosition = { top: 0, height: 1, left: 0, width: 1, column: 0, totalColumns: 1 }

/* -----------------------------------------------------------------------------
 * Placement within a day column's visible hours
 * -----------------------------------------------------------------------------*/

const getHourScale = (bounds: DayBounds) =>
  createRangeScale({ min: bounds.dayStartHour * 60, max: bounds.dayEndHour * 60 })

/**
 * Top and height within the start's day column, as fractions. The end counts from the same midnight,
 * so an event ending at the next midnight fills to the bottom.
 */
export function getDayPlacement(params: TimeRange & DayBounds) {
  const scale = getHourScale(params)
  const midnight = toDayNumber(params.start) * 1440
  const range = { start: toMinutes(params.start) - midnight, end: toMinutes(params.end) - midnight }
  const placement = scale.getPlacement(range)
  if (placement) return { top: placement.offset, height: placement.size }
  return { top: clampPercent(scale.toFraction(range.start)), height: 0 }
}

/** Top and height within a day column, as CSS percentages */
export function getTimeRangeBounds(params: TimeRange & DayBounds) {
  const { top, height } = getDayPlacement(params)
  return { top: `${top * 100}%`, height: `${height * 100}%` }
}

/** Where a time sits in the day grid, as a fraction clamped to the visible hours */
export const getTimePercent = (params: { date: CalendarDateTime } & DayBounds) =>
  clampPercent(getHourScale(params).toFraction(getMinutesSinceMidnight(params.date)))

/* -----------------------------------------------------------------------------
 * Timed events: overlapping ones share their column, per resource
 * -----------------------------------------------------------------------------*/

export function getEventLayout<E extends SchedulerPayload = SchedulerPayload>(
  params: { events: SchedulerEvent<E>[] } & DayBounds,
): Map<string, EventPosition> {
  const { events, ...bounds } = params
  const result = new Map<string, EventPosition>()

  const timed = events.filter((event) => !event.allDay)
  const lanes = stackRanges(timed.map((event) => ({ id: event.id, track: event.resourceId, ...toMinuteRange(event) })))

  for (const event of events) {
    if (event.allDay) {
      result.set(event.id, ALL_DAY_POSITION)
      continue
    }
    const { lane, lanes: totalColumns } = lanes.get(event.id)!
    const { top, height } = getDayPlacement({ ...event, ...bounds })
    result.set(event.id, {
      top,
      height,
      left: lane / totalColumns,
      width: 1 / totalColumns,
      column: lane,
      totalColumns,
    })
  }

  return result
}

/* -----------------------------------------------------------------------------
 * Days: which an event covers, and grouping by them
 * -----------------------------------------------------------------------------*/

/** The days an event occupies, inclusive. A timed event ending at midnight doesn't reach the next day. */
export function getEventDaySpan<E extends SchedulerPayload = SchedulerPayload>(event: SchedulerEvent<E>) {
  const start = toCalendarDate(event.start)
  let end = toCalendarDate(event.end)
  if (!event.allDay && getMinutesSinceMidnight(event.end) === 0 && end.compare(start) > 0) {
    end = end.subtract({ days: 1 })
  }
  return { start, end }
}

// inclusive days, as a range of day numbers
const toDayRange = (range: { start: CalendarDate | CalendarDateTime; end: CalendarDate | CalendarDateTime }) => ({
  start: toDayNumber(range.start),
  end: toDayNumber(range.end) + 1,
})

/** Events touching any visible day */
export function getVisibleEvents<E extends SchedulerPayload = SchedulerPayload>(
  events: SchedulerEvent<E>[],
  visibleRange: TimeRange,
): SchedulerEvent<E>[] {
  const visible = toDayRange(visibleRange)
  return events.filter((event) => isRangeOverlapping(toDayRange(getEventDaySpan(event)), visible))
}

/** A multi-day event lands in every day it spans */
export function groupEventsByDay<E extends SchedulerPayload = SchedulerPayload>(events: SchedulerEvent<E>[]) {
  const result = new Map<string, SchedulerEvent<E>[]>()
  for (const event of events) {
    const { start, end } = getEventDaySpan(event)
    for (let day = start; day.compare(end) <= 0; day = day.add({ days: 1 })) {
      const key = day.toString()
      const bucket = result.get(key)
      if (bucket) bucket.push(event)
      else result.set(key, [event])
    }
  }
  return result
}

/** Day buckets in order, each sorted by start time */
export function getAgendaGroups<E extends SchedulerPayload = SchedulerPayload>(events: SchedulerEvent<E>[]) {
  const groups = new Map<string, { date: CalendarDateTime; events: SchedulerEvent<E>[] }>()
  for (const event of [...events].sort((a, b) => a.start.compare(b.start))) {
    const day = toCalendarDate(event.start)
    const group = groups.get(day.toString())
    if (group) group.events.push(event)
    else groups.set(day.toString(), { date: toCalendarDateTime(day), events: [event] })
  }
  return [...groups.values()]
}

/* -----------------------------------------------------------------------------
 * All-day bars: one per event, so a multi-day event reads as one range and only its true ends resize
 * -----------------------------------------------------------------------------*/

export interface AllDayLayout<E extends SchedulerPayload> {
  segments: AllDaySegment<E>[]
  /** Rows the visible bars take, so the row can size itself */
  rows: number
  /** Bars past `maxRows`, counted per day */
  overflow: { date: CalendarDateTime; count: number }[]
}

export function getAllDayLayout<E extends SchedulerPayload>(params: {
  events: SchedulerEvent<E>[]
  days: CalendarDateTime[]
  /** The gesture under way, so the dragged bar follows the pointer */
  live?: { eventId: string; start: CalendarDateTime; end: CalendarDateTime } | null
  /** Rows to show before the rest become per-day counts. Unbounded when absent. */
  maxRows?: number | undefined
}): AllDayLayout<E> {
  const { events, days, live, maxRows = Infinity } = params
  const dayNumbers = days.map(toDayNumber)

  const segments: AllDaySegment<E>[] = []
  for (const event of events) {
    if (!event.allDay) continue
    const dragging = live?.eventId === event.id
    const { start, end } = toDayRange(dragging ? live! : event)

    // scan rather than index: a work-week filter leaves the visible days non-contiguous
    const first = dayNumbers.findIndex((day) => day >= start && day < end)
    if (first === -1) continue
    const last = dayNumbers.findLastIndex((day) => day >= start && day < end)

    segments.push({
      event,
      column: first,
      span: last - first + 1,
      isStart: dayNumbers[first] === start,
      isEnd: dayNumbers[last] === end - 1,
      dragging,
      level: 0,
    })
  }

  // each bar takes the first row free across its days, longest first
  const lanes = stackRanges(segments.map((s) => ({ id: s.event.id, start: s.column, end: s.column + s.span })))
  let rows = 0
  for (const segment of segments) {
    segment.level = lanes.get(segment.event.id)!.lane
    rows = Math.max(rows, segment.level + 1)
  }

  // past the cap a bar becomes a count on each day it covers, as calendars usually do
  const counts = new Map<number, number>()
  for (const segment of segments) {
    if (segment.level < maxRows) continue
    for (let i = segment.column; i < segment.column + segment.span; i++) counts.set(i, (counts.get(i) ?? 0) + 1)
  }

  return {
    segments: segments
      .filter((segment) => segment.level < maxRows)
      .sort((a, b) => a.column - b.column || b.span - a.span),
    rows: Math.min(rows, maxRows),
    overflow: [...counts].sort((a, b) => a[0] - b[0]).map(([index, count]) => ({ date: days[index]!, count })),
  }
}

/* -----------------------------------------------------------------------------
 * Columns and lookups
 * -----------------------------------------------------------------------------*/

/** A column is a day, or a day × resource when grouping by resource */
export function getColumns<E extends SchedulerPayload>(params: {
  days: CalendarDateTime[]
  resources: SchedulerResource<E>[]
  isGroupedByResource: boolean
}): SchedulerColumn<E>[] {
  const { days, resources, isGroupedByResource } = params
  if (!isGroupedByResource) return days.map((date) => ({ date }))
  return days.flatMap((date) => resources.map((resource) => ({ date, resource })))
}

export const findEvent = <E extends SchedulerPayload>(
  events: SchedulerEvent<E>[] | undefined,
  id: string | undefined,
) => (id == null ? undefined : events?.find((event) => event.id === id))

export const findResource = <E extends SchedulerPayload>(
  resources: SchedulerResource<E>[] | undefined,
  event: SchedulerEvent<E> | undefined,
) => (event?.resourceId ? resources?.find((resource) => resource.id === event.resourceId) : undefined)
