import type { CalendarDate, CalendarDateTime, DateFormatter, ZonedDateTime } from "@internationalized/date"

export type DateValue = CalendarDate | CalendarDateTime | ZonedDateTime

export type DateGranularity = "day" | "hour" | "minute" | "second"
export type DateAlignment = "start" | "end" | "center"

export type GetFormatterFn = (options: Intl.DateTimeFormatOptions) => DateFormatter
export type DateAvailableFn = (date: DateValue, locale: string) => boolean

/**
 * A rule that names dates: one date, a span from `start` to `end` (both included),
 * weekdays where `0` is Sunday, or a function.
 */
export type DateMatcher = DateValue | { start: DateValue; end: DateValue } | { weekday: number[] } | DateAvailableFn

export type DateMatchers = DateMatcher | DateMatcher[]
export type GetPlaceholderFn = (options: { field: string; locale: string }) => string
export type DateAdjustFn = (options: { startDate: DateValue; focusedDate: DateValue }) => {
  startDate: DateValue
  focusedDate: DateValue
  endDate: DateValue
}
export type DateFormatOptions = Intl.ResolvedDateTimeFormatOptions

export type DateRangePreset =
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "thisQuarter"
  | "lastQuarter"
  | "thisYear"
  | "lastYear"
  | "last3Days"
  | "last7Days"
  | "last14Days"
  | "last30Days"
  | "last90Days"
