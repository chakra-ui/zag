import { CalendarDate, type Calendar } from "@internationalized/date"
import { parseDateParts } from "@zag-js/utils/date"
import { parse } from "../date-input.parse"
import type { DateValue } from "../date-input.types"

interface PastedDateOptions {
  text: string
  locale: string
  timeZone: string
  calendar: Calendar
}

/** Reads an ISO date, or a full date in the field's calendar written the locale's way */
export function parsePastedDate(options: PastedDateOptions): DateValue | undefined {
  const { calendar, ...rest } = options
  try {
    return parse(rest.text)
  } catch {
    const parts = parseDateParts(rest)
    if (!parts) return
    const { year, month, day } = parts
    const date = new CalendarDate(calendar, year, month, day)
    // Moved by the calendar: the date doesn't exist
    if (date.year !== year || date.month !== month || date.day !== day) return
    return date
  }
}
