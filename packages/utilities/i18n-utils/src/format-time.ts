import { i18nCache } from "./cache"

export type TimeFormat = "12h" | "24h"

export interface FormatTimeOptions {
  format?: TimeFormat
  amLabel?: string
  pmLabel?: string
  withSeconds?: boolean
}

const getTimeFormatter = i18nCache(Intl.DateTimeFormat)

// `H:m` or `H:m:s`, one or two digits each, with optional fractional seconds
const TIME_RE = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.\d+)?)?$/

function getTimeParts(value: string | Date) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return {
      date: value,
      hours: value.getHours(),
      minutes: value.getMinutes(),
      seconds: value.getSeconds(),
    }
  }

  const match = TIME_RE.exec(value)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const seconds = match[3] ? Number(match[3]) : 0
  if (hours > 23 || minutes > 59 || seconds > 59) return null

  const date = new Date(0)
  date.setHours(hours, minutes, seconds, 0)

  return { date, hours, minutes, seconds }
}

export function formatTime(value: string | Date, locale: string, options: FormatTimeOptions = {}) {
  const { format = "24h", amLabel, pmLabel, withSeconds = false } = options
  const parts = getTimeParts(value)
  if (!parts) return null

  const formatter = getTimeFormatter(locale, {
    hour: format === "24h" ? "2-digit" : "numeric",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hour12: format === "12h",
  })

  if (format !== "12h") {
    return formatter.format(parts.date)
  }

  const isPm = parts.hours >= 12
  const tokens = formatter.formatToParts(parts.date)
  return tokens
    .map((token) => {
      if (token.type !== "dayPeriod") return token.value
      if (isPm) return pmLabel ?? token.value
      return amLabel ?? token.value
    })
    .join("")
}
