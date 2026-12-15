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
  // A CalendarDate has no time, so preset ranges compare cleanly with picked dates
  const today = toCalendarDate(now(timeZone))

  const weekStart = getStartOfWeek(today, locale, startOfWeek)
  const lastWeekStart = weekStart.add({ weeks: -1 })

  const lastMonth = today.add({ months: -1 })
  const lastYear = today.add({ years: -1 })

  const quarterStart = startOfMonth(today.add({ months: -((today.month - 1) % 3) }))
  const lastQuarterStart = quarterStart.add({ months: -3 })

  switch (preset) {
    case "thisWeek":
      return [weekStart, weekStart.add({ days: 6 })]
    case "lastWeek":
      return [lastWeekStart, lastWeekStart.add({ days: 6 })]
    case "thisMonth":
      return [startOfMonth(today), today]
    case "lastMonth":
      return [startOfMonth(lastMonth), endOfMonth(lastMonth)]
    case "thisQuarter":
      return [quarterStart, today]
    case "lastQuarter":
      return [lastQuarterStart, quarterStart.add({ days: -1 })]
    case "thisYear":
      return [startOfYear(today), today]
    case "lastYear":
      return [startOfYear(lastYear), endOfYear(lastYear)]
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
    default:
      throw new Error(`Invalid date range preset: ${preset}`)
  }
}
