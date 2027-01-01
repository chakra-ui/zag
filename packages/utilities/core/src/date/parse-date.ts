import { CalendarDate } from "@internationalized/date"
import { getDateInputFormat } from "./date-input-format"
import { normalizeYear } from "./date-year"
import { toAsciiDigits } from "./locale"
import type { DateValue } from "./types"

const isValidYear = (year: string | null | undefined): year is string => year != null && year.length === 4
const isValidMonth = (month: string | null | undefined): month is string =>
  month != null && parseFloat(month) >= 1 && parseFloat(month) <= 12
const isValidDay = (day: string | null | undefined): day is string =>
  day != null && parseFloat(day) >= 1 && parseFloat(day) <= 31

export interface ParseDatePartsOptions {
  text: string
  locale: string
  timeZone: string
}

/** The numbers of a full date written the locale's way, such as `12/25/2024`. Partial dates give nothing */
export function parseDateParts(options: ParseDatePartsOptions) {
  const { text, locale, timeZone } = options
  const digits = toAsciiDigits(text.trim(), locale)
  for (const pattern of getDateInputFormat(locale, timeZone).patterns) {
    const { year, month, day } = pattern.exec(digits)?.groups ?? {}
    if (isValidYear(year) && month && day) return { year: +year, month: +month, day: +day }
  }
}

export function parseDateString(date: string, locale: string, timeZone: string): DateValue | undefined {
  const text = date.trim()
  const { patterns } = getDateInputFormat(locale, timeZone)
  let parts: Record<string, string> | undefined
  for (const pattern of patterns) {
    parts = pattern.exec(text)?.groups
    if (parts) break
  }

  let { year, month, day } = parts ?? {}

  const typedDay = !!day

  if ((year || month || day) && (!year || !month || !day)) {
    const curr = new Date()
    year ||= curr.getFullYear().toString()
    month ||= (curr.getMonth() + 1).toString()
    day ||= curr.getDate().toString()
  }

  const normalizedYear = isValidYear(year) ? year : normalizeYear(year)

  if (isValidYear(normalizedYear) && isValidMonth(month) && isValidDay(day)) {
    const start = new CalendarDate(+normalizedYear, +month, 1)
    const daysInMonth = start.calendar.getDaysInMonth(start)
    // A typed day the month doesn't have is invalid; today's day filled in is clamped
    if (typedDay && +day > daysInMonth) return undefined
    return start.set({ day: Math.min(+day, daysInMonth) })
  }

  // Keep the fallback for ISO dates and month names. An unmatched numeric date is invalid.
  const isoDate = /^\d{4}(?:-\d{2}){0,2}$/.test(text)
  const isoDateTime = /^\d{4}-\d{2}-\d{2}T/.test(text)
  if (!isoDate && !isoDateTime && !/\p{L}{2}/u.test(text)) return

  const time = Date.parse(text)
  if (!isNaN(time)) {
    const date = new Date(time)
    return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
  }
}
