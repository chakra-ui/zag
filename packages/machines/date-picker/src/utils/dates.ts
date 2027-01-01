import {
  DateFormatter,
  endOfMonth,
  startOfMonth,
  toCalendarDateTime,
  toZoned,
  type CalendarIdentifier,
} from "@internationalized/date"
import { getWeekOfYear, isDateEqual } from "@zag-js/utils/date"
import type { DatePickerSchema, DateValue } from "../date-picker.types"

export function sortDates(values: Array<DateValue | null | undefined>) {
  return values
    .slice()
    .filter((date): date is DateValue => date != null)
    .sort((a, b) => a.compare(b))
}

export function adjustStartAndEndDate(value: Array<DateValue | null | undefined>): DateValue[] {
  const [startDate, endDate] = value
  let result: Array<DateValue | null | undefined>
  if (!startDate || !endDate) result = value
  else result = startDate.compare(endDate) <= 0 ? value : [endDate, startDate]
  return result as DateValue[]
}

export function isDateArrayEqual(a: DateValue[], b: DateValue[] | undefined) {
  if (a?.length !== b?.length) return false
  const len = Math.max(a.length, b.length)
  for (let i = 0; i < len; i++) {
    if (!isDateEqual(a[i], b[i])) return false
  }
  return true
}

export function isDateWithinRange(date: DateValue, value: Array<DateValue | null | undefined>) {
  const [startDate, endDate] = value
  if (!startDate || !endDate) return false
  return startDate.compare(date) <= 0 && endDate.compare(date) >= 0
}

/** No day of the month is between `min` and `max` */
export function isMonthOutsideRange(date: DateValue, min: DateValue | undefined, max: DateValue | undefined) {
  return (min != null && endOfMonth(date).compare(min) < 0) || (max != null && startOfMonth(date).compare(max) > 0)
}

export const isValidDate = (value: DateValue) => {
  return !Number.isNaN(value.day) && !Number.isNaN(value.month) && !Number.isNaN(value.year)
}

// ISO weeks start on Monday, so other rows span two. The middle day is in the one that holds most of the row
export function getWeekNumber(week: DateValue[], locale: string): number {
  const day = week[3] ?? week[0]
  return day ? getWeekOfYear(day, locale) : 0
}

/** Gives the new date the time, and time zone, of the existing one */
export const preserveTime = (existingDate: DateValue | undefined, newDate: DateValue): DateValue => {
  if (!existingDate || !("hour" in existingDate)) {
    return newDate
  }

  const isZoned = "timeZone" in existingDate

  let dateWithTime: DateValue = newDate
  if (!("hour" in newDate)) {
    if (isZoned) {
      dateWithTime = toZoned(toCalendarDateTime(newDate), existingDate.timeZone)
    } else {
      dateWithTime = toCalendarDateTime(newDate)
    }
  }

  return dateWithTime.set({
    hour: existingDate.hour,
    minute: existingDate.minute,
    second: existingDate.second,
    millisecond: existingDate.millisecond,
  })
}

/** The calendar for the locale, when it isn't the Gregorian one */
export function resolveCalendar(locale: string, createCalendar: DatePickerSchema["props"]["createCalendar"]) {
  if (!createCalendar) return undefined
  const id = new DateFormatter(locale).resolvedOptions().calendar as CalendarIdentifier
  return id === "gregory" || id === "iso8601" ? undefined : createCalendar(id)
}
