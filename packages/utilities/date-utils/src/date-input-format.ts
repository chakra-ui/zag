import { DateFormatter } from "@internationalized/date"

type DateField = "day" | "month" | "year"

interface DateInputFormat {
  patterns: RegExp[]
  separators: string
}

const sampleDate = new Date(Date.UTC(2000, 10, 23, 12))
// Keep the numeric format first when the two formats use the same separators.
const widths = ["numeric", "2-digit"] as const
const formats = new Map<string, DateInputFormat>()

function literalPattern(literal: string) {
  if (!literal) return ""
  if (!literal.trim()) return "\\s+"
  return literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*")
}

function fieldPattern(field: DateField) {
  const digits = field === "year" ? 4 : 2
  return `(?<${field}>\\d{1,${digits}})`
}

function createPattern(parts: Intl.DateTimeFormatPart[], separators: Set<string>) {
  const fields: { type: DateField; before: string }[] = []
  let literal = ""

  for (const { type, value } of parts) {
    if (type === "literal") {
      literal += value
    } else if (type === "day" || type === "month" || type === "year") {
      fields.push({ type, before: literal })
      literal = ""
    }
  }

  if (fields.length !== 3) return

  // Allow partial dates and a trailing separator while typing. Locale suffixes are optional.
  let tail = literal ? `(?:${literalPattern(literal)})?` : ""
  for (const { type, before } of fields.slice(1).reverse()) {
    for (const char of before) separators.add(char)
    tail = `(?:${literalPattern(before)}${fieldPattern(type)}?${tail})?`
  }

  const first = fields[0]
  return `^${literalPattern(first.before)}${fieldPattern(first.type)}?${tail}$`
}

export function getDateInputFormat(locale: string, timeZone: string): DateInputFormat {
  const key = `${locale}:${timeZone}`
  const cached = formats.get(key)
  if (cached) return cached

  const separators = new Set<string>()
  const patterns = new Set<string>()

  for (const width of widths) {
    const formatter = new DateFormatter(locale, { day: width, month: width, year: "numeric", timeZone })
    const pattern = createPattern(formatter.formatToParts(sampleDate), separators)
    if (pattern) patterns.add(pattern)
  }

  const format = {
    patterns: Array.from(patterns, (pattern) => new RegExp(pattern)),
    separators: [...separators].join(""),
  }
  formats.set(key, format)
  return format
}

export function getDateInputSeparators(locale: string, timeZone: string): string {
  return getDateInputFormat(locale, timeZone).separators
}
