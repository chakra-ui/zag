import {
  endOfMonth,
  endOfWeek,
  getLocalTimeZone,
  startOfMonth,
  startOfWeek,
  toCalendarDate,
  toCalendarDateTime,
  today,
  type CalendarDate,
  type CalendarDateTime,
  type DateDuration,
} from "@internationalized/date"
import { getEndOfWeek, getStartOfWeek } from "@zag-js/utils/date"
import type { HourRange, ViewType } from "../scheduler.types"

export interface DayBounds {
  dayStartHour: number
  dayEndHour: number
}

export interface TimeRange {
  start: CalendarDateTime
  end: CalendarDateTime
}

/* -----------------------------------------------------------------------------
 * Clock: dates as plain numbers, so the range rules can work on them
 * -----------------------------------------------------------------------------*/

export const getMinutesSinceMidnight = (date: CalendarDateTime) => date.hour * 60 + date.minute

/** The date's day on one continuous count */
export const toDayNumber = (date: CalendarDate | CalendarDateTime) => date.calendar.toJulianDay(date)

/** Wall-clock minutes on one continuous count */
export const toMinutes = (date: CalendarDateTime) => toDayNumber(date) * 1440 + getMinutesSinceMidnight(date)

export const toMinuteRange = (range: TimeRange) => ({ start: toMinutes(range.start), end: toMinutes(range.end) })

// `compare` can't be used here: it yields milliseconds within a day but whole days across one
export const getMinutesBetween = (start: CalendarDateTime, end: CalendarDateTime) => toMinutes(end) - toMinutes(start)

/** Signed, and ignores the time */
export const getDaysBetween = (start: CalendarDateTime, end: CalendarDateTime) => toDayNumber(end) - toDayNumber(start)

export const minDateTime = (a: CalendarDateTime, b: CalendarDateTime) => (a.compare(b) <= 0 ? a : b)
export const maxDateTime = (a: CalendarDateTime, b: CalendarDateTime) => (a.compare(b) >= 0 ? a : b)

export const startOfDay = (date: CalendarDateTime) => date.set({ hour: 0, minute: 0, second: 0, millisecond: 0 })

/** Today in `timeZone`, as a wall-clock date-time */
export const getToday = (timeZone?: string) => toCalendarDateTime(today(timeZone ?? getLocalTimeZone()))

/** Like `1h 30m` */
export function formatDuration(start: CalendarDateTime, end: CalendarDateTime): string {
  const diff = Math.max(0, getMinutesBetween(start, end))
  const h = Math.floor(diff / 60)
  const m = diff % 60
  if (h && m) return `${h}h ${m}m`
  return h ? `${h}h` : `${m}m`
}

/* -----------------------------------------------------------------------------
 * Views: what each shows, and how far the previous and next triggers move it
 * -----------------------------------------------------------------------------*/

const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

const VIEW_STEPS: Record<ViewType, DateDuration> = {
  day: { days: 1 },
  week: { weeks: 1 },
  timeline: { weeks: 1 },
  month: { months: 1 },
  year: { years: 1 },
  agenda: { days: 30 },
}

export function getVisibleRange(params: {
  view: ViewType
  date: CalendarDateTime
  locale: string
  firstDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined
}): TimeRange {
  const { view, date, locale, firstDay } = params
  const weekStart = firstDay == null ? undefined : DAY_NAMES[firstDay]
  switch (view) {
    case "day":
      return { start: date, end: date }
    // the timeline lays a week out horizontally
    case "week":
    case "timeline":
      return { start: startOfWeek(date, locale, weekStart), end: endOfWeek(date, locale, weekStart) }
    case "month":
      return {
        start: startOfWeek(startOfMonth(date), locale, weekStart),
        end: endOfWeek(endOfMonth(date), locale, weekStart),
      }
    case "year":
      return { start: startOfMonth(date.set({ month: 1 })), end: endOfMonth(date.set({ month: 12 })) }
    case "agenda":
      return { start: date, end: date.add({ days: 30 }) }
  }
}

/** The date a view moves to: forward for 1, back for -1 */
export function shiftDate(view: ViewType, date: CalendarDateTime, direction: 1 | -1): CalendarDateTime {
  return direction > 0 ? date.add(VIEW_STEPS[view]) : date.subtract(VIEW_STEPS[view])
}

export function getVisibleDays(params: { range: TimeRange; workWeekOnly: boolean; workWeekDays: number[] }) {
  const { range, workWeekOnly, workWeekDays } = params
  const days: CalendarDateTime[] = []
  for (let day = range.start; day.compare(range.end) <= 0; day = day.add({ days: 1 })) days.push(day)

  if (!workWeekOnly || workWeekDays.length === 0 || workWeekDays.length >= 7) return days
  return days.filter((day) => workWeekDays.includes(new Date(day.year, day.month - 1, day.day).getDay()))
}

const FOCUS_STEPS: Record<string, DateDuration> = {
  ArrowLeft: { days: -1 },
  ArrowRight: { days: 1 },
  ArrowUp: { weeks: -1 },
  ArrowDown: { weeks: 1 },
}

/** The day a key moves focus to, or null for keys that don't */
export function getFocusDateForKey(params: {
  key: string
  date: CalendarDateTime
  locale: string
  startOfWeek?: number | undefined
}): CalendarDateTime | null {
  const { key, date, locale, startOfWeek } = params
  if (key === "Home") return getStartOfWeek(date, locale, startOfWeek)
  if (key === "End") return getEndOfWeek(date, locale, startOfWeek)
  return FOCUS_STEPS[key] ? date.add(FOCUS_STEPS[key]) : null
}

/* -----------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------*/

export function createFormatters(params: { locale: string; timeZone: string }) {
  const { locale, timeZone } = params
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone, ...options })
  return {
    weekDayShort: format({ weekday: "short" }),
    weekDayLong: format({ weekday: "long" }),
    weekDayNarrow: format({ weekday: "narrow" }),
    time: format({ hour: "numeric", minute: "2-digit" }),
    range: format({ month: "short", day: "numeric", year: "numeric" }),
    longDate: format({ weekday: "long", month: "long", day: "numeric" }),
    month: format({ month: "long" }),
  }
}

export type SchedulerFormatters = ReturnType<typeof createFormatters>

/** Keyed by `CalendarDate` string, so a re-render costs a Map hit instead of N `format()` calls */
export function createDayCellLabels(params: { locale: string; timeZone: string; range: TimeRange }) {
  const { locale, timeZone, range } = params
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
  const labels = new Map<string, string>()
  // ±7 days so a month grid's leading and trailing outside dates still hit the cache
  const stop = toCalendarDate(range.end).add({ days: 7 })
  for (
    let day = toCalendarDate(range.start).subtract({ days: 7 });
    day.compare(stop) <= 0;
    day = day.add({ days: 1 })
  ) {
    labels.set(day.toString(), formatter.format(day.toDate(timeZone)))
  }
  return labels
}

export function createHourRange(params: DayBounds & { locale: string }): HourRange {
  const { dayStartHour, dayEndHour, locale } = params
  const hourSpan = dayEndHour - dayStartHour
  const formatter = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" })
  return {
    start: dayStartHour,
    end: dayEndHour,
    hours: Array.from({ length: hourSpan + 1 }, (_, i) => {
      const value = dayStartHour + i
      const label = formatter.format(new Date(Date.UTC(2020, 5, 15, Math.min(value, 23), 0)))
      return { value, label, percent: hourSpan === 0 ? 0 : i / hourSpan }
    }),
  }
}
