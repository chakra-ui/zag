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

const getStartOfQuarter = (date: DateValue) => startOfMonth(date.add({ months: -((date.month - 1) % 3) }))

export function getDateRangePreset(
  preset: DateRangePreset,
  locale: string,
  timeZone: string,
  startOfWeek?: number,
): [DateValue, DateValue] {
  // A CalendarDate has no time, so preset ranges compare cleanly with picked dates
  const today = toCalendarDate(now(timeZone))

  switch (preset) {
    case "thisWeek": {
      const start = getStartOfWeek(today, locale, startOfWeek)
      return [start, start.add({ days: 6 })]
    }
    case "lastWeek": {
      const start = getStartOfWeek(today, locale, startOfWeek).add({ weeks: -1 })
      return [start, start.add({ days: 6 })]
    }
    case "thisMonth":
      return [startOfMonth(today), today]
    case "lastMonth": {
      const date = today.add({ months: -1 })
      return [startOfMonth(date), endOfMonth(date)]
    }
    case "thisQuarter":
      return [getStartOfQuarter(today), today]
    case "lastQuarter": {
      const start = getStartOfQuarter(today)
      return [start.add({ months: -3 }), start.add({ days: -1 })]
    }
    case "thisYear":
      return [startOfYear(today), today]
    case "lastYear": {
      const date = today.add({ years: -1 })
      return [startOfYear(date), endOfYear(date)]
    }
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
