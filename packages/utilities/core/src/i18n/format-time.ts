import { cached } from "./cache"

const getDateFormat = /*#__PURE__*/ cached<Intl.DateTimeFormatOptions, typeof Intl.DateTimeFormat>(Intl.DateTimeFormat)

export type TimeFormat = "12h" | "24h"

export interface FormatTimeOptions {
  /**
   * Whether to use a 12-hour or 24-hour clock
   * @default "24h"
   */
  format?: TimeFormat
  /**
   * Replaces the locale's AM label in 12-hour format
   */
  amLabel?: string
  /**
   * Replaces the locale's PM label in 12-hour format
   */
  pmLabel?: string
  /**
   * Whether to show seconds
   * @default false
   */
  withSeconds?: boolean
}

// `H:m` or `H:m:s`, one or two digits each, with optional fractional seconds
const TIME_RE = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.\d+)?)?$/

function getTimeParts(value: string | Date) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return { date: value, hours: value.getHours() }
  }

  const match = TIME_RE.exec(value)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const seconds = match[3] ? Number(match[3]) : 0
  if (hours > 23 || minutes > 59 || seconds > 59) return null

  const date = new Date(0)
  date.setHours(hours, minutes, seconds, 0)
  return { date, hours }
}

/**
 * Formats a `Date` or a `"HH:mm"` / `"HH:mm:ss"` string as a time. Returns `null` for an invalid time.
 */
export function formatTime(value: string | Date, locale: string, options: FormatTimeOptions = {}): string | null {
  const { format = "24h", amLabel, pmLabel, withSeconds = false } = options
  const parts = getTimeParts(value)
  if (!parts) return null

  const formatter = getDateFormat(locale, {
    hour: format === "24h" ? "2-digit" : "numeric",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hourCycle: format === "12h" ? "h12" : "h23",
  })

  if (format !== "12h") return formatter.format(parts.date)

  const isPm = parts.hours >= 12
  return formatter
    .formatToParts(parts.date)
    .map((token: Intl.DateTimeFormatPart) => {
      if (token.type !== "dayPeriod") return token.value
      return (isPm ? pmLabel : amLabel) ?? token.value
    })
    .join("")
}
