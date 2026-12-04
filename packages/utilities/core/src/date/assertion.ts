import { getDayOfWeek, isSameDay, toCalendarDate, toCalendarDateTime } from "@internationalized/date"
import type { DateMatcher, DateMatchers, DateValue } from "./types"

export function isDateEqual(dateA: DateValue | null | undefined, dateB?: DateValue | null) {
  if (dateA == null || dateB == null) return dateA === dateB
  if (!("hour" in dateA) && !("hour" in dateB)) return isSameDay(dateA, dateB)
  return toCalendarDateTime(dateA).compare(toCalendarDateTime(dateB)) === 0
}

export function matchesDate(date: DateValue, matchers: DateMatchers | null | undefined, locale: string) {
  if (!matchers) return false
  const list = Array.isArray(matchers) ? matchers : [matchers]
  return list.some((matcher) => matchesOne(date, matcher, locale))
}

function matchesOne(date: DateValue, matcher: DateMatcher, locale: string) {
  if (typeof matcher === "function") return matcher(date, locale)
  const day = toCalendarDate(date)
  if ("weekday" in matcher) return matcher.weekday.includes(getDayOfWeek(day, "en-US"))
  if ("start" in matcher) {
    return day.compare(toCalendarDate(matcher.start)) >= 0 && day.compare(toCalendarDate(matcher.end)) <= 0
  }
  return isSameDay(day, matcher)
}

/** Whether a date can't be picked: it matches an `unavailable` rule or is outside `min` and `max`. */
export function isDateUnavailable(
  date: DateValue | null,
  unavailable: DateMatchers | undefined,
  locale: string,
  minValue?: DateValue | null,
  maxValue?: DateValue | null,
) {
  if (!date) return false
  if (matchesDate(date, unavailable, locale)) return true
  return isDateOutsideRange(date, minValue, maxValue)
}

export function isDateOutsideRange(date: DateValue, startDate?: DateValue | null, endDate?: DateValue | null) {
  return (startDate != null && date.compare(startDate) < 0) || (endDate != null && date.compare(endDate) > 0)
}

export function isPreviousRangeInvalid(startDate: DateValue, minValue?: DateValue | null, maxValue?: DateValue | null) {
  const prevDate = startDate.subtract({ days: 1 })
  return isSameDay(prevDate, startDate) || isDateOutsideRange(prevDate, minValue, maxValue)
}

export function isNextRangeInvalid(endDate: DateValue, minValue?: DateValue | null, maxValue?: DateValue | null) {
  const nextDate = endDate.add({ days: 1 })
  return isSameDay(nextDate, endDate) || isDateOutsideRange(nextDate, minValue, maxValue)
}
