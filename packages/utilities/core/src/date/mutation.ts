import {
  type Calendar,
  type DateValue,
  getLocalTimeZone,
  toCalendar,
  toCalendarDateTime,
  today,
} from "@internationalized/date"
import { constrainValue } from "./constrain"
import { matchesDate } from "./assertion"
import type { DateMatchers } from "./types"

export function getTodayDate(timeZone?: string, calendar?: Calendar) {
  const tod = today(timeZone ?? getLocalTimeZone())
  if (calendar) return toCalendar(tod, calendar)
  return tod
}

export function setCalendar(date: DateValue, calendar: Calendar) {
  return toCalendar(toCalendarDateTime(date), calendar)
}

export function setDate(
  date: DateValue,
  startDate: DateValue,
  unavailable: DateMatchers,
  locale: string,
  minValue: DateValue,
  maxValue: DateValue,
) {
  let result: DateValue | undefined
  result = constrainValue(date, minValue, maxValue)
  result = getPreviousAvailableDate(date, startDate, locale, unavailable)
  return result
}

export function getPreviousAvailableDate(
  date: DateValue,
  minValue: DateValue,
  locale: string,
  unavailable?: DateMatchers,
) {
  if (!unavailable) {
    return date
  }

  while (date.compare(minValue) >= 0 && matchesDate(date, unavailable, locale)) {
    date = date.subtract({ days: 1 })
  }

  if (date.compare(minValue) >= 0) {
    return date
  }
}
