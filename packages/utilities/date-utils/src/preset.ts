import {
  endOfMonth,
  endOfYear,
  now,
  startOfMonth,
  startOfYear,
  toCalendarDate,
  type DateValue,
} from "@internationalized/date"
import { getStartOfWeek } from "./date-month"
import type { DateRangePreset } from "./types"

export function getDateRangePreset(
  preset: DateRangePreset,
  locale: string,
  timeZone: string,
  startOfWeek?: number,
): [DateValue, DateValue] {
  // Convert ZonedDateTime to CalendarDate to ensure consistent date type without time components
  // This prevents issues with mixed date types in comparisons and range operations
  const today = toCalendarDate(now(timeZone))

  switch (preset) {
    case "thisWeek":
      return getWeekRange(getStartOfWeek(today, locale, startOfWeek))
    case "thisMonth":
      return [startOfMonth(today), today]
    case "thisQuarter":
      return [startOfMonth(today).add({ months: -((today.month - 1) % 3) }), today]
    case "thisYear":
      return [startOfYear(today), today]
    case "last3Days":
      return [today.add({ days: -2 }), today]
    case "last7Days":
      return [today.add({ days: -6 }), today]
    case "last14Days":
      return [today.add({ days: -13 }), today]
    case "last30Days":
      return [today.add({ days: -29 }), today]
    case "last90Days":
      return [today.add({ days: -89 }), today]
    case "lastMonth":
      return [startOfMonth(today.add({ months: -1 })), endOfMonth(today.add({ months: -1 }))]
    case "lastQuarter":
      return [
        startOfMonth(today.add({ months: -((today.month - 1) % 3) - 3 })),
        endOfMonth(today.add({ months: -((today.month - 1) % 3) - 1 })),
      ]
    case "lastWeek":
      return getWeekRange(getStartOfWeek(today, locale, startOfWeek).add({ weeks: -1 }))
    case "lastYear":
      return [startOfYear(today.add({ years: -1 })), endOfYear(today.add({ years: -1 }))]
    default:
      throw new Error(`Invalid date range preset: ${preset}`)
  }
}

function getWeekRange(start: DateValue): [DateValue, DateValue] {
  return [start, start.add({ days: 6 })]
}
